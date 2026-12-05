import { randomUUID } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { defineBoolean, defineSecret, defineString } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { normalizeParentPhone, normalizeStudentId, readEnrollment, readStudent, serviceAccount } from './roster.js';

const adminUid = '4Y82k6RBaRUPflZriPsUvQv1qKj2';
const sheetId = defineString('STUDENT_SHEET_ID');
const enableBulkEnrollment = defineBoolean('STUDENT_BULK_ENROLLMENT_ENABLED', { default: false });
const authApiKey = defineSecret('STUDENT_AUTH_API_KEY');
const sessionPrefix = 'library-student-session-';
const credentialUid = studentId => `library-student-${studentId.toLowerCase()}`;
const sessionUid = studentId => `${sessionPrefix}${studentId.toLowerCase()}`;
initializeApp({ serviceAccountId: serviceAccount });

const unavailable = () => new HttpsError('unavailable', 'Không xác minh được quyền truy cập. Em hãy thử lại.');
const invalidCredentials = () => new HttpsError('unauthenticated', 'Student ID hoặc mật khẩu không đúng.');
const denied = () => new HttpsError('permission-denied', 'Không có quyền thực hiện thao tác này.');

async function profile(studentId) {
  let student;
  try {
    student = await readStudent(sheetId.value(), studentId);
  } catch {
    throw unavailable();
  }
  if (student.status === 'inactive') throw new HttpsError('permission-denied', 'Tài khoản đã nghỉ học.', { reason: 'inactive' });
  if (student.status !== 'active') throw unavailable();
  return student;
}

async function limitAttempts(uid) {
  const db = getFirestore();
  const ref = db.doc(`libraryStudentLoginLimits/${uid}`);
  await db.runTransaction(async transaction => {
    const now = Date.now();
    const previous = (await transaction.get(ref)).data();
    const current = previous?.resetAt > now ? previous : { count: 0, resetAt: now + 15 * 60 * 1000 };
    if (current.count >= 15) throw new HttpsError('resource-exhausted', 'Quá nhiều lần thử. Em hãy chờ rồi thử lại.');
    transaction.set(ref, { count: current.count + 1, resetAt: current.resetAt });
  });
}

async function checkPassword(uid, password) {
  if (typeof password !== 'string' || !password || password.length > 128) throw invalidCredentials();
  const formattedPassword = normalizeParentPhone(password);
  if (!formattedPassword) throw invalidCredentials();
  const auth = getAuth();
  let user;
  try {
    user = await auth.getUser(uid);
  } catch (error) {
    if (error.code === 'auth/user-not-found') throw invalidCredentials();
    throw error;
  }
  if (!user.email || user.disabled) throw invalidCredentials();
  await limitAttempts(uid);
  const url = new URL('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword');
  url.searchParams.set('key', authApiKey.value());
  const response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, password: formattedPassword, returnSecureToken: true }),
    signal: AbortSignal.timeout(8000)
  });
  const result = await response.json();
  if (response.ok && result.localId === uid) return;
  const reason = result.error?.message?.split(' : ')[0];
  if (['INVALID_LOGIN_CREDENTIALS', 'EMAIL_NOT_FOUND', 'INVALID_PASSWORD', 'USER_DISABLED'].includes(reason)) throw invalidCredentials();
  if (reason === 'TOO_MANY_ATTEMPTS_TRY_LATER' || response.status === 429) {
    throw new HttpsError('resource-exhausted', 'Quá nhiều lần thử. Em hãy chờ rồi thử lại.');
  }
  throw unavailable();
}

async function requireSession(request, uid) {
  if (request.auth?.uid !== uid) throw denied();
  try {
    const token = request.rawRequest.get('Authorization')?.slice('Bearer '.length);
    const decoded = await getAuth().verifyIdToken(token, true);
    if (decoded.uid !== uid) throw denied();
    return decoded;
  } catch (error) {
    if (['auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found', 'auth/id-token-expired'].includes(error.code)) {
      throw new HttpsError('unauthenticated', 'Phiên đăng nhập đã hết hiệu lực.');
    }
    if (error instanceof HttpsError) throw error;
    throw unavailable();
  }
}

async function createCredential(studentId, password) {
  const auth = getAuth();
  const uid = credentialUid(studentId);
  try {
    await auth.getUser(uid);
    return 'existing';
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }
  try {
    await auth.createUser({ uid, email: `${randomUUID()}@student.ht-english-library.invalid`, password });
  } catch (error) {
    if (error.code === 'auth/uid-already-exists') return 'existing';
    throw error;
  }
  return 'created';
}

async function provision(afterRow, submittedId) {
  const studentId = normalizeStudentId(submittedId);
  if (submittedId !== undefined && !studentId) throw new HttpsError('invalid-argument', 'Student ID không hợp lệ.');
  if (!studentId && !enableBulkEnrollment.value()) {
    throw new HttpsError('failed-precondition', 'Đang thử nghiệm từng tài khoản. Cần chỉ định Student ID.');
  }
  if (!Number.isSafeInteger(afterRow) || afterRow < 2) throw new HttpsError('invalid-argument', 'Vị trí tiếp tục không hợp lệ.');
  const { students, skippedRows, nextRow } = await readEnrollment(sheetId.value(), afterRow, studentId);
  const results = await Promise.allSettled(students.map(({ studentId, password }) => createCredential(studentId, password)));
  const report = { created: 0, existing: 0, skippedRows, failedRows: [], nextRow };
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') report[result.value]++;
    else report.failedRows.push(students[index].row);
  });
  return report;
}

export const studentAccess = onCall({
  region: 'asia-southeast1', serviceAccount, maxInstances: 3, timeoutSeconds: 30, secrets: [authApiKey],
  cors: ['https://htenglish232.github.io']
}, async request => {
  const { action, password, studentId: submittedId, afterRow = 2 } = request.data ?? {};
  try {
    if (action === 'provision') {
      await requireSession(request, adminUid);
      return await provision(afterRow, submittedId);
    }
    if (action === 'login') {
      const studentId = normalizeStudentId(submittedId);
      if (!studentId) throw invalidCredentials();
      await checkPassword(credentialUid(studentId), password);
      const { name, className } = await profile(studentId);
      // The browser gets a passwordless session UID. Its token cannot change the credential account.
      const token = await getAuth().createCustomToken(sessionUid(studentId));
      return { token, name, className };
    }
    if (action === 'check') {
      const uid = request.auth?.uid;
      const studentId = uid?.startsWith(sessionPrefix) ? normalizeStudentId(uid.slice(sessionPrefix.length)) : '';
      if (!studentId || uid !== sessionUid(studentId)) throw denied();
      const decoded = await requireSession(request, uid);
      if (decoded.firebase.sign_in_provider !== 'custom') throw denied();
      const { name, className } = await profile(studentId);
      return { name, className };
    }
    throw new HttpsError('invalid-argument', 'Thao tác không hợp lệ.');
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    // Upstream errors can contain authorization headers, credentials or sheet values.
    throw unavailable();
  }
});
