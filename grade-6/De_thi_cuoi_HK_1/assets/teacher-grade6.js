import { grade6HkiSchools } from '../../../assets/grade6-hki-games.js';
import { grade6PrintLayouts } from './print-layouts.js';

const byId = id => document.getElementById(id);
const number = new URLSearchParams(location.search).get('de');

async function loadExam() {
  if (!Object.hasOwn(grade6PrintLayouts, number)) {
    byId('paper-status').textContent = 'Vui lòng chọn đề lớp 6 từ danh mục thư viện.';
    return;
  }
  try {
    const filename = `HT_English_Grade6_HKI_De_${number}.html`;
    const response = await fetch(filename);
    if (!response.ok) throw new Error('Không mở được đề nguồn.');
    const markup = await response.text();
    // Read the same JSON used by the student interface without running the source page.
    const data = markup.match(/<script>const EXAM = (.*?);<\/script>/s)?.[1];
    if (!data) throw new Error('Đề nguồn thiếu dữ liệu câu hỏi.');
    const exam = JSON.parse(data);
    if (exam.number !== number || exam.sections.length !== 4) throw new Error('Cấu trúc đề không hợp lệ.');
    const school = grade6HkiSchools[number];
    const name = 'Đề số ' + number + (school ? ' – ' + school : '');
    const count = exam.sections.flatMap(section => section.tasks.flatMap(task => task.questions)).length;
    byId('teacher-print-title').textContent = name;
    document.title = 'In ' + name + ' · Tiếng Anh 6 HKI';
    byId('paper-question-count').textContent = count + ' câu';
    const list = byId('paper-section-list');
    exam.sections.forEach(({ letter, name }) => {
      const item = document.createElement('li');
      const part = document.createElement('b');
      part.textContent = letter;
      item.append(part, name);
      list.append(item);
    });
    const original = byId('paper-student-link');
    original.href = filename;
    if (number === '11') {
      const note = byId('paper-audio-note');
      note.textContent = 'Tệp nghe Task 2 hiện có trong đề nguồn khác chủ đề các câu 6–10. Các câu này đang chờ xác minh.';
      note.hidden = false;
    }
    initTeacherPrint(exam, {
      ...grade6PrintLayouts[number], grade: 6, authority: (school || 'HT English Center').toLocaleUpperCase('vi'),
      title: 'ĐỀ ÔN TẬP TIẾNG ANH LỚP 6 – HỌC KỲ I', subject: 'Đề số ' + number
    });
    for (const id of ['open-paper-options', 'paper-facts', 'paper-section-list', 'paper-student-link', 'paper-audio-block']) byId(id).hidden = false;
    byId('paper-status').textContent = '';
  } catch (error) {
    byId('paper-status').textContent = 'Chưa tải được đề gốc. Hãy mở lại đường dẫn In đề từ thư viện.';
    console.error(error);
  }
}

loadExam();
