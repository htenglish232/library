import { staffLoginUrl } from './staff-return.js';

export function renderStudentGate(gate) {
  gate.innerHTML = `
    <div class="student-brand"><span class="student-logo" aria-hidden="true">HT</span> HT English</div>
    <h1 id="student-access-title">Đăng nhập học sinh</h1>
    <p id="student-notice" role="status" aria-live="polite">Đang kiểm tra quyền truy cập…</p>
    <noscript>Bật JavaScript để đăng nhập và làm bài.</noscript>
    <form id="student-login" hidden>
        <label for="student-id">Student ID
            <input id="student-id" autocomplete="username" autocapitalize="characters" spellcheck="false" maxlength="32" required>
        </label>
        <div>
            <label for="student-password">Mật khẩu</label>
            <div class="student-password-row">
                <input id="student-password" type="password" autocomplete="current-password" maxlength="128" required>
                <button id="student-toggle-password" type="button" aria-label="Hiện mật khẩu" aria-controls="student-password">Hiện</button>
            </div>
        </div>
        <label class="student-remember"><input id="student-remember" type="checkbox"> Ghi nhớ đăng nhập trên thiết bị</label>
        <button id="student-sign-in" class="student-primary" type="submit">Đăng nhập</button>
    </form>
    <div id="student-ready" hidden>
        <h2 id="student-greeting" tabindex="-1"></h2>
        <p>Lớp <strong id="student-class-confirmation"></strong></p>
        <button id="student-start" class="student-primary" type="button">BẮT ĐẦU LÀM BÀI</button>
    </div>
    <div class="student-links" id="student-account-controls" hidden>
        <button id="student-switch" type="button">Đổi tài khoản</button>
        <button id="student-retry" type="button" hidden>Kiểm tra lại</button>
    </div>
    <footer><a id="student-staff-link">Đăng nhập Giáo viên / Admin</a></footer>
  `;
  gate.querySelector('#student-staff-link').href = staffLoginUrl();
}
