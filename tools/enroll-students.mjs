import { createRequire } from 'node:module';
import { studentEndpoint } from '../assets/student-endpoint.js';

const usage = 'node tools/enroll-students.mjs --one STUDENT_ID';
const [mode, id, ...extra] = process.argv.slice(2);
if (extra.length || mode !== '--one' || !/^HT-\d{6}$/i.test(id ?? '')) throw new Error(usage);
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

const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ data: { action: 'provision', studentId: id } }), signal: AbortSignal.timeout(40000) });
const { result, error } = await response.json();
if (!response.ok || !result) throw new Error(`Enrollment failed (HTTP ${response.status}, ${error?.status ?? 'UNKNOWN'}).`);
console.info(JSON.stringify(result, null, 2));
if (result.failed.length || (!result.created && !result.existing)) process.exitCode = 1;
