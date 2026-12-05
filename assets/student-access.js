import { auth, db } from './firebase-client.js';
import { ADMIN_UID, firebaseConfig, useEmulators } from './firebase-config.js';
import { studentEndpoint } from './student-endpoint.js';
import { browserLocalPersistence, browserSessionPersistence, doc, getDocFromServer,
  initializeApp, initializeAuth, setPersistence, signInWithCustomToken, signOut } from './firebase-sdk.js';

const serviceUrl = studentEndpoint || `https://asia-southeast1-${firebaseConfig.projectId}.cloudfunctions.net/studentAccess`;
const messages = {
  UNAUTHENTICATED: 'Student ID hoặc mật khẩu không đúng.',
  PERMISSION_DENIED: 'Tài khoản chưa được cấp quyền truy cập.',
  RESOURCE_EXHAUSTED: 'Quá nhiều lần thử. Em hãy chờ rồi thử lại.',
  UNAVAILABLE: 'Không xác minh được quyền truy cập. Em hãy thử lại.'
};
const describeError = error => messages[error.code] ? error.message : messages.UNAVAILABLE;

async function callStudentAccess(data, user) {
  const headers = { 'Content-Type': 'application/json' };
  if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
  const response = await fetch(serviceUrl, {
    method: 'POST', headers, body: JSON.stringify({ data }), cache: 'no-store', signal: AbortSignal.timeout(32000)
  });
  const payload = await response.json();
  if (response.ok && payload.result) return payload.result;
  const code = payload.error?.status;
  const inactive = payload.error?.details?.reason === 'inactive';
  const error = new Error(inactive ? 'STUDENT ID ĐÃ BỊ VÔ HIỆU HÓA. Vui lòng liên hệ Admin HT English để được hỗ trợ.' : messages[code] ?? messages.UNAVAILABLE);
  error.code = code;
  throw error;
}

async function staffMayContinue() {
  try {
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) return false;
    if (user.uid === ADMIN_UID) return true;
    const member = await getDocFromServer(doc(db, 'libraryMembers', user.uid));
    return auth.currentUser?.uid === user.uid && member.data()?.status === 'active';
  } catch {
    return false;
  }
}

export async function mountStudentAccess(gate, worksheet, { nameInput, classInput, onOpen, reveal }) {
  const byId = id => gate.querySelector(`#${id}`);
  const login = byId('student-login');
  const password = byId('student-password');
  const ready = byId('student-ready');
  const notice = byId('student-notice');
  const controls = byId('student-account-controls');
  const retry = byId('student-retry');
  let profile;

  function openWorksheet() {
    if (profile && studentAuth.currentUser?.uid !== profile.uid) {
      void checkSession();
      return;
    }
    if (profile && nameInput && classInput) {
      nameInput.value = profile.name;
      classInput.value = profile.className;
      nameInput.readOnly = true;
      classInput.readOnly = true;
    }
    gate.hidden = true;
    if (reveal) reveal();
    else {
      worksheet.hidden = false;
      worksheet.inert = false;
      worksheet.focus();
    }
    onOpen?.(profile);
  }

  if (await staffMayContinue()) {
    openWorksheet();
    return;
  }
  if (useEmulators) {
    notice.textContent = 'Cổng học sinh đang tắt trong chế độ giả lập Firebase của thư viện.';
    return;
  }

  const studentAuth = initializeAuth(initializeApp(firebaseConfig, 'ht-library-student'), {
    persistence: [browserLocalPersistence, browserSessionPersistence]
  });

  function showLogin(message = '') {
    profile = undefined;
    ready.hidden = true;
    controls.hidden = true;
    login.hidden = false;
    notice.textContent = message;
  }

  function showStudent(result, user) {
    profile = { uid: user.uid, studentId: result.studentId, name: result.name, className: result.className };
    byId('student-greeting').textContent = `Xin chào, ${profile.name}!`;
    byId('student-class-confirmation').textContent = profile.className;
    login.hidden = true;
    retry.hidden = true;
    ready.hidden = false;
    controls.hidden = false;
    notice.textContent = '';
    byId('student-greeting').focus();
  }

  async function checkSession() {
    const user = studentAuth.currentUser;
    if (!user) return showLogin();
    notice.textContent = 'Đang kiểm tra quyền truy cập…';
    controls.hidden = true;
    ready.hidden = true;
    retry.hidden = true;
    profile = undefined;
    try {
      const result = await callStudentAccess({ action: 'check' }, user);
      if (studentAuth.currentUser === user) showStudent(result, user);
      else showLogin();
    } catch (error) {
      if (error.code === 'UNAUTHENTICATED' || ['auth/user-token-expired', 'auth/user-disabled'].includes(error.code)) {
        await signOut(studentAuth);
        showLogin('Phiên đã hết hiệu lực. Em hãy đăng nhập lại.');
        return;
      }
      controls.hidden = false;
      retry.hidden = false;
      notice.textContent = describeError(error);
    }
  }

  byId('student-toggle-password').addEventListener('click', event => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    event.currentTarget.textContent = show ? 'Ẩn' : 'Hiện';
    event.currentTarget.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
  login.addEventListener('submit', async event => {
    event.preventDefault();
    const button = byId('student-sign-in');
    if (button.disabled) return;
    button.disabled = true;
    notice.textContent = 'Đang đăng nhập…';
    try {
      await setPersistence(studentAuth, byId('student-remember').checked ? browserLocalPersistence : browserSessionPersistence);
      const result = await callStudentAccess({ action: 'login', studentId: byId('student-id').value, password: password.value });
      const { user } = await signInWithCustomToken(studentAuth, result.token);
      showStudent(result, user);
    } catch (error) {
      notice.textContent = describeError(error);
    } finally {
      password.value = '';
      button.disabled = false;
    }
  });
  byId('student-start').addEventListener('click', openWorksheet);
  retry.addEventListener('click', checkSession);
  byId('student-switch').addEventListener('click', async () => {
    try {
      await signOut(studentAuth);
      login.reset();
      showLogin();
      byId('student-id').focus();
    } catch {
      notice.textContent = messages.UNAVAILABLE;
    }
  });
  await studentAuth.authStateReady();
  await checkSession();
}
