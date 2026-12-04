import { renderStudentGate } from './student-gate.js';

const gate = document.createElement('section');
gate.id = 'student-access';
gate.className = 'student-access';
gate.setAttribute('aria-labelledby', 'student-access-title');
document.body.prepend(gate);
const ownInert = new Set();
for (const child of document.body.children) {
  if (child === gate || child.inert) continue;
  child.inert = true;
  ownInert.add(child);
}

function reveal() {
  document.getElementById('ht-student-gate-style').remove();
  for (const child of ownInert) child.inert = false;
}

function prefill(profile) {
  if (!profile) return;
  const studentName = /^(?:họ (?:và )?tên(?: học sinh)?|tên học sinh|student name|full name)$/i;
  const studentClass = /^(?:lớp(?: học)?|lớp\s*\/\s*lớp học|student class|class)$/i;
  const inputs = document.querySelectorAll('input:not([type]), input[type=text], input[type=search], select');
  for (const input of inputs) {
    if (gate.contains(input) || input.disabled) continue;
    const labels = [...input.labels ?? []].map(label => label.textContent.trim().replace(/[:*]\s*$/, ''));
    const id = input.id.toLowerCase().replace(/[^a-z]/g, '');
    const nameMatch = ['studentname', 'studentnameinput', 'studentfullname', 'fullname', 'hoten', 'tenhocsinh', 'stuname', 'pname', 'inpname'].includes(id) ||
      labels.some(label => studentName.test(label));
    const classMatch = ['studentclass', 'studentclassinput', 'lop', 'cls', 'stuclass', 'pclass', 'inpclass', 'classname'].includes(id) ||
      labels.some(label => studentClass.test(label));
    const idMatch = id === 'studentcode' || id === 'studentid';
    if (!nameMatch && !classMatch && !idMatch) continue;
    const value = nameMatch ? profile.name : classMatch ? profile.className : profile.studentId;
    if (!value) continue;
    if (input instanceof HTMLSelectElement) {
      const option = [...input.options].find(item => item.value === value || item.textContent.trim() === value);
      if (!option) continue;
      input.value = option.value;
    } else {
      input.value = value;
      input.readOnly = true;
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

try {
  renderStudentGate(gate);
  const { mountStudentAccess } = await import('./student-access.js');
  await mountStudentAccess(gate, null, { reveal, onOpen: prefill });
} catch {
  document.getElementById('student-notice').textContent = 'Không tải được cổng đăng nhập. Em hãy tải lại trang.';
}
