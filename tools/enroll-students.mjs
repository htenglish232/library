import { createRequire } from 'node:module';
import { setTimeout as pause } from 'node:timers/promises';
import { studentEndpoint } from '../assets/student-endpoint.js';

const usage = 'node tools/enroll-students.mjs --one STUDENT_ID | --all';
const [mode, id, ...extra] = process.argv.slice(2);
if (extra.length || (mode === '--all' ? id !== undefined : mode !== '--one' || !/^HT-\d{6}$/i.test(id ?? ''))) throw new Error(usage);
const endpoint = new URL(studentEndpoint);
if (endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.workers.dev') || endpoint.pathname !== '/studentAccess') {
  throw new Error('The configured student endpoint is not the production Workers endpoint.');
}

const require = createRequire(import.meta.url);
const auth = require('firebase-tools/lib/auth.js');
const account = auth.getGlobalDefaultAccount();
if (!account) throw new Error('Sign in with npx firebase login before creating student accounts.');
auth.setActiveAccount({}, account);
const { access_token: token } = await auth.getAccessToken(account.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform']);
if (!token) throw new Error('Firebase CLI did not provide a Google access token.');

const report = { created: 0, existing: 0, skipped: [], failed: [] };
let afterRow = 2;
do {
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ data: { action: 'provision', studentId: id, afterRow } }), signal: AbortSignal.timeout(40000) });
  const { result, error } = await response.json();
  if (!response.ok || !result) {
    console.info(JSON.stringify(report));
    throw new Error(`Enrollment paused before the next batch (HTTP ${response.status}, ${error?.status ?? 'UNKNOWN'}). Existing accounts can be skipped on retry.`);
  }
  report.created += result.created;
  report.existing += result.existing;
  report.skipped.push(...result.skipped);
  report.failed.push(...result.failed);
  afterRow = result.nextRow;
  if (afterRow !== null) await pause(3000);
} while (afterRow !== null);
console.info(JSON.stringify(report, null, 2));
if (report.failed.length) process.exitCode = 1;
