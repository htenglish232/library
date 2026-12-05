import { renderStudentGate } from './student-gate.js';

const gate = document.getElementById('student-access');
try {
  renderStudentGate(gate);
  const { mountStudentAccess } = await import('./student-access.js');
  const openExam = window.openStudentPilotExam;
  if (typeof openExam !== 'function') throw new Error('Exam script missing');
  await mountStudentAccess(gate, document.querySelector('[data-student-worksheet]'), { onOpen: openExam });
} catch {
  document.getElementById('student-notice').textContent = 'Không tải được cổng đăng nhập. Em hãy tải lại trang.';
}
