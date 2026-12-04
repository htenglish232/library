import { createRemoteJWKSet, jwtVerify } from 'jose';
import { cell, normalizeParentPhone, normalizeStudentId, planEnrollment, planSingleEnrollment } from '../../functions/roster-policy.js';
import { customToken, googleJson, googleToken, readRoster, readValues } from './google.js';
export { StudentAccessState } from './state.js';

const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const credentialUid = id => `library-student-${id.toLowerCase()}`;
const sessionPrefix = 'library-student-session-';
const sessionUid = id => `${sessionPrefix}${id.toLowerCase()}`;
const origins = new Set(['https://htenglish232.github.io', 'http://127.0.0.1:8766']);

class RequestError extends Error {
  constructor(http, status, details) { super(status); this.http = http; this.details = details; }
}
const denied = () => new RequestError(403, 'PERMISSION_DENIED');
const invalidCredentials = () => new RequestError(401, 'UNAUTHENTICATED');
const unavailable = () => new RequestError(503, 'UNAVAILABLE');
const tooMany = () => new RequestError(429, 'RESOURCE_EXHAUSTED');
const invalid = () => new RequestError(400, 'INVALID_ARGUMENT');

const coordinator = (env, path, payload) => env.STUDENTS.getByName('library').fetch(`https://coordinator.internal/${path}`,
  { method: 'POST', body: JSON.stringify(payload) }).then(response => response.json());
const bearer = request => /^Bearer (\S+)$/.exec(request.headers.get('Authorization') ?? '')?.[1];
const authUrl = env => `https://identitytoolkit.googleapis.com/v1/projects/${env.PROJECT_ID}/accounts`;

async function parseBody(request) {
  if (Number(request.headers.get('Content-Length')) > 4096 || !request.body) throw invalid();
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 4096) { await reader.cancel(); throw invalid(); }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()).data;
  } catch { throw invalid(); }
  finally { reader.releaseLock(); }
}

async function lookup(env, uid, operatorToken) {
  const response = await googleJson(`${authUrl(env)}:lookup`, {
    token: operatorToken ?? await googleToken(env), body: { localId: [uid] } });
  if (!response.ok) throw unavailable();
  return response.data.users?.find(user => user.localId === uid);
}

async function passwordLogin(env, studentId, password) {
  const user = await lookup(env, credentialUid(studentId));
  if (!user?.email || user.disabled) throw invalidCredentials();
  const url = new URL('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword');
  url.searchParams.set('key', env.STUDENT_AUTH_API_KEY);
  const result = await googleJson(url, { body: { email: user.email, password, returnSecureToken: true } });
  if (result.ok && result.data.localId === user.localId) return;
  const code = result.data.error?.message?.split(' : ')[0];
  if (['INVALID_LOGIN_CREDENTIALS', 'EMAIL_NOT_FOUND', 'INVALID_PASSWORD', 'USER_DISABLED'].includes(code)) throw invalidCredentials();
  if (result.status === 429 || code === 'TOO_MANY_ATTEMPTS_TRY_LATER') throw tooMany();
  throw unavailable();
}

async function checkSession(request, env) {
  const token = bearer(request);
  if (!token) throw invalidCredentials();
  let payload;
  try {
    ({ payload } = await jwtVerify(token, googleKeys, { issuer: `https://securetoken.google.com/${env.PROJECT_ID}`,
      audience: env.PROJECT_ID, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'sub', 'auth_time'] }));
  } catch (error) {
    if (error.code === 'ERR_JWKS_TIMEOUT' || error instanceof TypeError) throw unavailable();
    throw invalidCredentials();
  }
  const uid = payload.sub;
  const now = Math.floor(Date.now() / 1000);
  if (typeof uid !== 'string' || !uid.startsWith(sessionPrefix) || !Number.isSafeInteger(payload.auth_time) ||
      payload.auth_time > now || payload.iat > now || payload.firebase?.sign_in_provider !== 'custom') throw invalidCredentials();
  const id = normalizeStudentId(uid.slice(sessionPrefix.length));
  if (!id || uid !== sessionUid(id)) throw invalidCredentials();
  const user = await lookup(env, uid);
  if (!user || user.disabled || Number(user.validSince ?? 0) > payload.auth_time) throw invalidCredentials();
  return id;
}

async function profile(env, studentId) {
  if (env.PILOT_STUDENT_ID && studentId !== env.PILOT_STUDENT_ID) throw denied();
  const student = await coordinator(env, 'profile', { studentId });
  if (student.status === 'inactive') throw new RequestError(403, 'PERMISSION_DENIED', { reason: 'inactive' });
  if (student.status !== 'active') throw unavailable();
  return { studentId, name: student.name, className: student.className };
}

async function verifyOperator(request, env) {
  const token = bearer(request);
  if (!token || request.headers.has('Origin')) throw denied();
  const permissions = ['firebaseauth.users.create', 'firebaseauth.users.get'];
  const response = await googleJson(`https://cloudresourcemanager.googleapis.com/v1/projects/${env.PROJECT_ID}:testIamPermissions`,
    { token, body: { permissions } });
  if (!response.ok || !permissions.every(permission => response.data.permissions?.includes(permission))) throw denied();
  return token;
}

async function enroll(request, env, data) {
  const token = await verifyOperator(request, env);
  const id = normalizeStudentId(data.studentId);
  const after = data.afterRow ?? 2;
  if ((data.studentId !== undefined && !id) || !Number.isSafeInteger(after) || after < 2) throw invalid();
  if (env.PILOT_STUDENT_ID && id !== env.PILOT_STUDENT_ID) throw denied();
  if (!id && env.BULK_ENABLED !== 'true') throw denied();
  const rows = await readRoster(env);
  const plan = id ? planSingleEnrollment(rows, id) : planEnrollment(rows, after, 8);
  const report = { created: 0, existing: 0, skipped: plan.skippedRows.map(row => ({ row, reason: 'roster' })), failed: [], nextRow: plan.nextRow };
  if (!plan.candidates.length) return report;
  const values = await readValues(env, plan.candidates.flatMap(({ row }) => [`C${row}:D${row}`, `I${row}`]), 'UNFORMATTED_VALUE');
  await Promise.all(plan.candidates.map(async ({ row, id: rawId }, index) => {
    const studentId = normalizeStudentId(rawId);
    const [phone, recheckedId] = values[index * 2][0] ?? [];
    const status = values[index * 2 + 1][0]?.[0];
    if (studentId !== normalizeStudentId(recheckedId) || cell(status) !== 'Đang học') {
      report.skipped.push({ row, studentId, reason: 'roster' });
      return;
    }
    const password = normalizeParentPhone(phone);
    if (!password) { report.skipped.push({ row, studentId, reason: 'phone' }); return; }
    const uid = credentialUid(studentId);
    try {
      if (await lookup(env, uid, token)) { report.existing++; return; }
      const { data, ok } = await googleJson(authUrl(env), { token, body: {
        localId: uid, email: `${crypto.randomUUID()}@student.ht-english-library.invalid`, password } });
      if (ok && data.localId === uid) report.created++;
      else if (['DUPLICATE_LOCAL_ID', 'UID_ALREADY_EXISTS'].includes(data.error?.message) && await lookup(env, uid, token)) report.existing++;
      else report.failed.push({ row, studentId, reason: 'firebase' });
    } catch { report.failed.push({ row, studentId, reason: 'firebase' }); }
  }));
  return report;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const path = new URL(request.url).pathname;
    const headers = { 'Cache-Control': 'no-store' };
    if (origin && origins.has(origin)) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, Vary: 'Origin',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS' });
    const reply = (data, status = 200) => Response.json(data, { status, headers });
    try {
      if (path !== '/studentAccess' || (origin && !origins.has(origin))) throw denied();
      if (request.method === 'OPTIONS' && origin) return new Response(null, { status: 204, headers });
      if (request.method !== 'POST' || !request.headers.get('Content-Type')?.startsWith('application/json')) throw invalid();
      const data = await parseBody(request);
      if (data?.action === 'provision') return reply({ result: await enroll(request, env, data) });
      if (data?.action === 'check') return reply({ result: await profile(env, await checkSession(request, env)) });
      if (data?.action !== 'login') throw invalid();
      const id = normalizeStudentId(data.studentId);
      const password = typeof data.password === 'string' && data.password.length <= 128 ? normalizeParentPhone(data.password) : '';
      if (!id || !password || (env.PILOT_STUDENT_ID && env.PILOT_STUDENT_ID !== id)) throw invalidCredentials();
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(request.headers.get('CF-Connecting-IP') ?? 'local'));
      const network = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      if (!await coordinator(env, 'attempt', { studentId: id, network })) throw tooMany();
      await passwordLogin(env, id, password);
      const student = await profile(env, id);
      return reply({ result: { ...student, token: await customToken(env, sessionUid(id)) } });
    } catch (error) {
      const safe = error instanceof RequestError ? error : unavailable();
      return reply({ error: { status: safe.message, details: safe.details } }, safe.http);
    }
  }
};
