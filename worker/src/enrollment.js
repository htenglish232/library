import { cell, normalizeParentPhone, normalizeStudentId, selectProfile } from '../../functions/roster-policy.js';
import { googleJson } from './google.js';

export const credentialUid = id => `library-student-${id.toLowerCase()}`;
export const authUrl = env => `https://identitytoolkit.googleapis.com/v1/projects/${env.PROJECT_ID}/accounts`;

const batchSize = 32;
const maxBatches = 40; // Leave room for authorization and Sheets under Workers Free's 50-subrequest limit.
const groupsOf = (items, size) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

export function prepareEnrollment([details, placements]) {
  const rows = [];
  const ids = new Map();
  for (let i = 0; i < Math.max(details.length, placements.length); i++) {
    const [name, phone, rawId] = details[i] ?? [];
    const [classes, status] = placements[i] ?? [];
    if (![name, phone, rawId, classes, status].some(value => cell(value))) continue;
    const studentId = normalizeStudentId(rawId);
    const row = i + 3;
    if (studentId) {
      const occurrences = ids.get(studentId) ?? [];
      occurrences.push(row);
      ids.set(studentId, occurrences);
    }
    rows.push({ row, name, phone, studentId, classes, status });
  }
  const candidates = [];
  const rowsToReview = [];
  for (const entry of rows) {
    if (cell(entry.status) === 'Đã nghỉ') continue;
    const { studentId, row, phone } = entry;
    let reason;
    if (!studentId) reason = 'student-id';
    else if (ids.get(studentId).length > 1) reason = 'duplicate-id';
    else if (selectProfile(entry).status !== 'active') reason = 'profile-or-status';
    const password = reason ? '' : normalizeParentPhone(phone);
    if (!reason && !password) reason = cell(phone) ? 'invalid-phone' : 'missing-phone';
    if (reason) rowsToReview.push({ row, reason });
    else candidates.push({ row, studentId, password });
  }
  const duplicates = [...ids.values()].filter(group => group.length > 1);
  return { candidates, rowsToReview, duplicateRows: duplicates.flat(), scanned: rows.length,
    ineligible: rows.length - candidates.length, duplicateIds: duplicates.length };
}

export async function createEnrollmentBatch(env, token, students, request = googleJson) {
  const endpoint = authUrl(env);
  const uids = students.map(student => credentialUid(student.studentId));
  const lookup = await request(`${endpoint}:lookup`, { token, body: { localId: uids } });
  if (!lookup.ok) throw new Error('Firebase lookup failed');
  const known = new Set((lookup.data.users ?? []).map(user => user.localId));
  const pending = students.filter((_, index) => !known.has(uids[index]));
  const report = { created: 0, existing: students.length - pending.length, failed: [] };
  for (const group of groupsOf(pending, 5)) {
    await Promise.all(group.map(async ({ row, studentId, password }) => {
      const uid = credentialUid(studentId);
      try {
        const { data, ok } = await request(endpoint, { token, body: {
          localId: uid, email: `${crypto.randomUUID()}@student.ht-english-library.invalid`, password } });
        if (ok && data.localId === uid) { report.created++; return; }
        if (['DUPLICATE_LOCAL_ID', 'UID_ALREADY_EXISTS'].includes(data.error?.message)) { report.existing++; return; }
      } catch { /* The report never includes the Firebase response or credentials. */ }
      report.failed.push(row);
    }));
  }
  return report;
}

export async function runEnrollment({ read, authorize, create }, offset = 0) {
  const report = { scanned: 0, created: 0, existing: 0, ineligible: 0, duplicateIds: 0, errors: 0, deferred: 0,
    rowsToReview: [], duplicateRows: [], failedRows: [], status: 'failed', nextOffset: 0 };
  let stage = 'sheets';
  try {
    const { candidates, ...summary } = prepareEnrollment(await read());
    Object.assign(report, summary);
    if (candidates.length) {
      const start = offset < candidates.length ? offset : 0;
      const end = Math.min(start + batchSize * maxBatches, candidates.length);
      const batches = groupsOf(candidates.slice(start, end), batchSize);
      report.deferred = candidates.length - end;
      report.nextOffset = report.deferred ? end : 0;
      stage = 'firebase-authorization';
      const token = await authorize();
      stage = 'firebase';
      for (const group of groupsOf(batches, 3)) {
        const results = await Promise.allSettled(group.map(batch => create(batch, token)));
        for (const [index, result] of results.entries()) {
          if (result.status === 'rejected') {
            report.failedRows.push(...group[index].map(student => student.row));
            continue;
          }
          report.created += result.value.created;
          report.existing += result.value.existing;
          report.failedRows.push(...result.value.failed);
        }
      }
    }
    report.errors = report.failedRows.length;
    report.status = report.errors || report.deferred ? 'incomplete' : 'success';
    if (report.errors) report.nextOffset = 0;
  } catch {
    report.errors++;
    report.errorStage = stage;
    report.nextOffset = 0;
  }
  return report;
}
