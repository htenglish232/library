import { DurableObject } from 'cloudflare:workers';
import { normalizeStudentId, selectProfile } from '../../functions/roster-policy.js';
import { readRoster } from './google.js';

export class StudentAccessState extends DurableObject {
  pending = new Map();
  busy = false;
  nextRead = 0;

  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, hits INTEGER, reset INTEGER)');
    ctx.storage.sql.exec('CREATE INDEX IF NOT EXISTS attempts_reset ON attempts(reset)');
  }

  async fetch(request) {
    const { studentId, network } = await request.json();
    if (new URL(request.url).pathname === '/attempt') return Response.json(this.allowAttempt(studentId, network));
    return new Promise(resolve => {
      const listeners = this.pending.get(studentId) ?? [];
      listeners.push(resolve);
      this.pending.set(studentId, listeners);
      this.schedule();
    });
  }

  allowAttempt(studentId, network) {
    const sql = this.ctx.storage.sql;
    const now = Date.now();
    sql.exec('DELETE FROM attempts WHERE reset <= ?', now);
    const limits = [`student:${studentId}`, `network:${network}`];
    const hits = limits.map(key => sql.exec('SELECT hits FROM attempts WHERE key = ?', key).toArray()[0]?.hits ?? 0);
    if (hits[0] >= 12 || hits[1] >= 1200) return false;
    for (const [index, key] of limits.entries()) {
      sql.exec('INSERT INTO attempts VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET hits = hits + 1',
        key, now + (index === 0 ? 15 * 60000 : 60000));
    }
    return true;
  }

  schedule() {
    if (this.busy) return;
    this.busy = true;
    // Start each Sheets request after all the requests in that batch have arrived.
    setTimeout(() => this.flush(), Math.max(125, this.nextRead - Date.now()));
  }

  async flush() {
    const group = this.pending;
    this.pending = new Map();
    this.nextRead = Date.now() + 1150;
    const students = new Map();
    try {
      for (const entry of await readRoster(this.env)) {
        const id = normalizeStudentId(entry.id);
        if (id && group.has(id)) students.set(id, students.has(id) ? null : entry);
      }
    } catch { students.clear(); }
    for (const [id, listeners] of group) {
      const entry = students.get(id);
      const result = entry ? selectProfile(entry) : { status: 'unknown' };
      for (const resolve of listeners) resolve(Response.json(result));
    }
    this.busy = false;
    if (this.pending.size) this.schedule();
  }
}
