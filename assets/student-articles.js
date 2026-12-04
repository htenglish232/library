import { renderStudentGate } from './student-gate.js';

const gate = document.getElementById('student-access');
try {
  renderStudentGate(gate);
  const { mountStudentAccess } = await import('./student-access.js');
  await mountStudentAccess(gate, document.querySelector('[data-student-worksheet]'), {
    nameInput: document.getElementById('studentName'),
    classInput: document.getElementById('studentClass')
  });
} catch {
  document.getElementById('student-notice').textContent = 'Không tải được cổng đăng nhập. Em hãy tải lại trang.';
}
