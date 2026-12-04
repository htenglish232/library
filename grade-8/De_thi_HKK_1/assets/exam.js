// The data-facing pieces below are used with the exam template's shared UI.
const sectionsData = EXAM.sections;
const questions = sectionsData.flatMap(section => section.tasks.flatMap(task => task.questions));
const legacyStorageKey = 'ht-english-grade8-hki-2025-de-' + EXAM.number;
let storageKey = legacyStorageKey;
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const statuses = { correct: 'Đúng', wrong: 'Sai', blank: 'Chưa làm', pending: 'Chờ xác minh' };
const statusKeys = ['correct', 'wrong', 'blank', 'pending'];
const cleanDisplay = text => {
  const scratch = document.createElement('span');
  richText(scratch, text);
  return scratch.textContent;
};

function richText(element, text) {
  const stack = [element];
  for (const part of text.split(/(<\/?[ubi]>)/)) {
    if (/^<[ubi]>$/.test(part)) {
      const tag = node(part[1]);
      stack.at(-1).append(tag);
      stack.push(tag);
    } else if (/^<\/[ubi]>$/.test(part)) {
      if (stack.length > 1) stack.pop();
    } else {
      stack.at(-1).append(part.replace(/&(amp|lt|gt);/g, (_, value) => ({ amp: '&', lt: '<', gt: '>' })[value]));
    }
  }
}

function richBlock(tag, text, className) {
  const block = node(tag, undefined, className);
  richText(block, text);
  return block;
}

function buildInput(row) {
  const q = row.q;
  const count = q.fields ?? 1;
  const controls = [];
  for (let index = 0; index < count; index++) {
    const input = node('input');
    input.type = 'text';
    input.id = 'answer-' + q.id + (index ? '-' + (index + 1) : '');
    input.maxLength = 300;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.lang = 'en';
    input.autocapitalize = 'off';
    if (q.starter) {
      const label = node('label', undefined, 'rewrite');
      label.append(node('span', q.starter), input);
      if (q.givenPunctuation) label.append(node('small', 'Dấu câu in sẵn: ' + q.givenPunctuation));
      row.field.append(label);
    } else {
      input.setAttribute('aria-label', 'Đáp án câu ' + q.label + (count > 1 ? ', ô ' + (index + 1) : ''));
      row.field.append(input);
    }
    input.addEventListener('input', changed);
    controls.push(input);
  }
  row.read = () => {
    const values = controls.map(input => input.value.trim());
    return values.some(Boolean) ? values.join(' | ') : '';
  };
  row.restore = value => {
    if (typeof value !== 'string') return;
    const values = count > 1 ? value.split(' | ') : [value];
    controls.forEach((control, index) => { control.value = values[index] ?? ''; });
  };
}

function buildOrder(row) {
  const { q } = row;
  const parts = q.chips;
  let selected = [];
  const order = node('div', undefined, 'order');
  const chosen = node('div', undefined, 'word-area');
  chosen.setAttribute('aria-label', 'Thứ tự đã chọn');
  const bank = node('div', undefined, 'word-bank');
  bank.setAttribute('aria-label', 'Thẻ có thể chọn');
  const actions = node('div', undefined, 'actions');
  const undo = button('Hoàn tác', () => commit(selected.slice(0, -1), undo));
  const reset = button('Làm lại', () => commit([]));
  actions.append(undo, reset);
  order.append(chosen, bank, actions);
  if (q.options?.length) {
    const original = node('details');
    original.append(node('summary', 'Phương án trong đề gốc'));
    q.options.forEach((text, index) => original.append(richBlock('p', q.labels[index] + '. ' + text)));
    order.append(original);
  }
  row.field.append(order);

  function render() {
    chosen.replaceChildren();
    bank.replaceChildren();
    if (!selected.length) chosen.append(node('small', 'Thứ tự em chọn sẽ hiện ở đây.'));
    selected.forEach((index, pos) => {
      const chip = button(parts[index], () => commit(selected.filter((_, i) => i !== pos)));
      chip.setAttribute('aria-label', 'Bỏ thẻ ' + parts[index]);
      chip.disabled = submitted;
      chosen.append(chip);
    });
    parts.forEach((part, index) => {
      if (selected.includes(index)) return;
      const chip = button(part, () => commit([...selected, index]));
      chip.disabled = submitted;
      bank.append(chip);
    });
    undo.disabled = reset.disabled = submitted || !selected.length;
  }
  function commit(next, focus) {
    if (submitted) return;
    selected = next;
    render();
    changed();
    (focus && !focus.disabled ? focus : bank.querySelector('button') ?? undo).focus({ preventScroll: true });
  }
  row.read = () => [...selected];
  row.restore = value => {
    if (Array.isArray(value)) selected = [...new Set(value.filter(index => Number.isInteger(index) && index >= 0 && index < parts.length))];
    render();
  };
  render();
}

function addQuestionContext(container, q, solution = false) {
  if (q.prompt) container.append(richBlock('p', q.prompt, q.type === 'order-dialog' ? 'prompt dialogue' : 'prompt'));
  else if (solution && q.readingContext) container.append(node('p', q.readingContext, 'prompt'));
  for (const file of q.images ?? []) {
    const image = node('img', undefined, 'question-media');
    image.src = 'assets/images/de-' + EXAM.number + '/' + file;
    image.alt = q.imageAlt ?? 'Hình minh họa của câu ' + q.label;
    container.append(image);
  }
}

function buildQuestion(q) {
  const field = node('fieldset', undefined, 'question');
  field.id = 'question-' + q.id;
  field.lang = 'en';
  field.append(node('legend', 'Question ' + q.label));
  const row = { id: q.id, q, field };
  rows.push(row);
  addQuestionContext(field, q);
  if (q.type === 'choice' || q.type === 'tf') buildChoice(row, q.options);
  else if (q.type.startsWith('order')) buildOrder(row);
  else buildInput(row);
  return field;
}

function buildSourceTable(data) {
  const table = node('table', undefined, 'source-table');
  const headings = node('thead');
  const row = node('tr');
  data[0].forEach(text => {
    const cell = richBlock('th', text);
    cell.scope = 'col';
    row.append(cell);
  });
  headings.append(row);
  const columns = node('tr');
  data[1].forEach(lines => {
    const cell = node('td');
    lines.forEach(text => cell.append(richBlock('p', text)));
    columns.append(cell);
  });
  const body = node('tbody');
  body.append(columns);
  table.append(headings, body);
  return table;
}

function buildExam() {
  for (const segment of sectionsData) {
    const { letter, name, tasks } = segment;
    const section = node('section', undefined, 'section');
    section.id = 'part-' + letter;
    const heading = node('div', undefined, 'section-title');
    const title = node('h3', segment.title || 'PART ' + letter + ': ' + name);
    title.tabIndex = -1;
    const max = tasks.flatMap(task => task.questions).reduce((sum, q) => sum + (q.pending ? 0 : q.weight), 0);
    heading.append(title, node('span', points(max) + ' điểm chấm'));
    section.append(heading);
    if (segment.lead.length) {
      const list = node('ul', undefined, 'instructions');
      segment.lead.forEach(text => list.append(richBlock('li', text)));
      section.append(list);
    }
    for (const [taskIndex, data] of tasks.entries()) {
      const reading = data.passage.length > 0;
      const task = reading ? node('div', undefined, 'reading-task') : section;
      if (reading) section.append(task);
      const taskTitle = richBlock('h4', data.title, 'task-title');
      taskTitle.lang = 'en';
      task.append(taskTitle);
      if (data.audio) {
        const [file, lines, warning, clip] = data.audio;
        const track = { title: 'Task ' + (taskIndex + 1), file, lines, warning, clip };
        if (file) task.append(buildPlayer(track));
        else {
          const panel = node('div', 'Chưa có bản ghi khớp với bài nghe này.', 'audio-player audio-error');
          audioPlayers.push({ panel, track, audio: node('audio') });
          task.append(panel);
        }
      }
      if (data.example.length) {
        const example = node('div', undefined, 'source-example');
        data.example.forEach(text => example.append(richBlock('p', text, 'prompt')));
        task.append(example);
      }
      if (data.table) task.append(buildSourceTable(data.table));
      if (reading) {
        const passage = node('details', undefined, 'passage');
        passage.open = true;
        passage.append(node('summary', 'Bài đọc'));
        const passageBody = node('div', undefined, 'passage-body');
        passage.lang = 'en';
        passage.tabIndex = 0;
        passage.setAttribute('role', 'region');
        taskTitle.id = 'reading-task-' + data.questions[0].id;
        passage.setAttribute('aria-labelledby', taskTitle.id);
        data.passage.forEach(text => passageBody.append(richBlock('p', text, 'passage-line')));
        passage.append(passageBody);
        task.append(passage);
      }
      let truthTable;
      if (data.truthTable) {
        truthTable = makeTable('', ['Statements', 'True', 'False'], 'source-table truth-table');
        truthTable.table.querySelector('caption').remove();
        task.append(truthTable.table);
      }
      for (const q of data.questions) {
        if (q.subheading) task.append(node('h5', q.subheading, 'task-title'));
        const question = buildQuestion(q);
        if (truthTable) {
          const controls = [...question.querySelectorAll('.choice')];
          controls.forEach((label, index) => {
            label.querySelector('input').setAttribute('aria-label', q.label + ' · ' + q.options[index]);
          });
          appendTableRow(truthTable.body, [question, ...controls]);
        } else task.append(question);
      }
    }
    byId('sections').append(section);
    const link = node('a', 'Phần ' + letter);
    link.href = '#' + section.id;
    link.setAttribute('aria-label', 'Phần ' + letter + ' · ' + name);
    byId('section-nav').append(link);
  }
}

function normalize(text, questionMarkRequired = false) {
  const value = text.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/"\s+/g, '"').trim();
  return questionMarkRequired ? value : value.replace(/\.$/, '');
}

function expectedAnswer(q) {
  if (q.pending) {
    const index = q.labels?.indexOf(q.official) ?? -1;
    return index >= 0 ? q.official + '. ' + cleanDisplay(q.options[index]) : q.official;
  }
  if (q.fields > 1) return q.keys.map(key => key.replaceAll(' | ', ' / ')).join(' hoặc ');
  if (q.type === 'choice' || q.type === 'tf') {
    return q.keys.map(key => q.labels[letters.indexOf(key)] + '. ' + cleanDisplay(q.options[letters.indexOf(key)])).join(' / ');
  }
  if (q.type === 'order-dialog') return q.targetOrder.join(' – ');
  if (q.type === 'order') return q.keys.join(' / ');
  return q.keys.join(' / ');
}

function evaluate(row) {
  const { q } = row;
  const value = row.read();
  const blank = !value.length;
  let answer = value;
  let correct = false;
  const expected = expectedAnswer(q);
  if (q.type === 'choice' || q.type === 'tf') {
    const index = letters.indexOf(value);
    answer = blank ? '' : q.labels[index] + '. ' + cleanDisplay(q.options[index]);
    correct = q.keys.includes(value);
  } else if (q.type.startsWith('order')) {
    const parts = value.map(index => q.chips[index]);
    if (q.type === 'order-dialog') {
      answer = parts.join(' – ');
      correct = parts.length === q.targetOrder.length && parts.every((text, i) => text === q.targetOrder[i]);
    } else {
      answer = parts.join(' ').replace(/\s+([,.!?])/g, '$1');
      correct = parts.length === q.chips.length && q.keys.some(key => normalize(answer, key.endsWith('?')) === normalize(key, key.endsWith('?')));
    }
  } else {
    const starter = q.gradingStarter;
    if (starter && !blank && !normalize(value).startsWith(normalize(starter) + ' ')) answer = starter + ' ' + value;
    const required = q.keys.some(key => key.endsWith('?'));
    correct = q.keys.some(key => normalize(value, required) === normalize(key, required)
      || normalize(answer, required) === normalize(key, required));
    if (correct && q.keys.some(key => normalize(value, required) === normalize(key, required))) answer = value;
  }
  const status = q.pending ? 'pending' : blank ? 'blank' : correct ? 'correct' : 'wrong';
  return { ...row, answer, expected, status, score: status === 'correct' ? q.weight : 0, max: q.pending ? 0 : q.weight };
}

function showReview(result) {
  const { q, field, status, id } = result;
  const review = buildReview(result);
  review.id = 'review-' + id;
  if (status !== 'pending' && (q.type === 'choice' || q.type === 'tf')) {
    result.inputs.forEach(input => {
      if (q.keys.includes(input.value)) input.parentElement.classList.add('answer-key');
      else if (input.checked) input.parentElement.classList.add('answer-error');
    });
  } else if (status === 'correct' || status === 'wrong') {
    const mark = status === 'correct' ? 'answer-key' : 'answer-error';
    field.querySelectorAll('input, .word-area button').forEach(control => control.classList.add(mark));
  }
  field.classList.add('question-' + status);
  field.append(review);
}

function buildReview(result) {
  const { q, status, answer, expected, score, max } = result;
  const review = node('div', undefined, 'review');
  review.lang = 'vi';
  review.append(node('h5', statuses[status] + (max ? ' · ' + points(score) + '/' + points(max) + ' điểm' : ''), status));
  const list = node('dl');
  pair(list, 'Đáp án của em', answer || '—', status);
  pair(list, status === 'pending' ? 'Hướng dẫn chấm ghi' : 'Đáp án chấp nhận', expected, status === 'pending' ? 'pending' : 'correct');
  if (q.translation) pair(list, 'Dịch nghĩa', q.translation);
  if (q.note) pair(list, 'Giải thích', q.note);
  if (q.quote) pair(list, q.section === 'A' ? 'Lời thoại' : 'Dẫn chứng', q.quote);
  if (q.issue && q.issue !== q.note) pair(list, 'Đối chiếu nguồn', q.issue);
  review.append(list);
  if (q.pronunciation) {
    const controls = node('div', undefined, 'actions');
    const message = node('small');
    message.setAttribute('role', 'status');
    q.options.map(cleanDisplay).forEach(word => {
      controls.append(button('🔊 ' + word, () => {
        const engine = window.speechSynthesis;
        const voice = engine?.getVoices().find(item => item.localService && /^en\b/i.test(item.lang));
        if (!voice) {
          message.textContent = 'Thiết bị chưa có giọng tiếng Anh ngoại tuyến.';
          return;
        }
        message.textContent = '';
        engine.cancel();
        const sample = new SpeechSynthesisUtterance(word);
        sample.voice = voice;
        sample.lang = voice.lang;
        engine.speak(sample);
      }));
    });
    window.speechSynthesis?.getVoices();
    review.append(controls, message);
  }
  return review;
}

function gradeAttempt() {
  grading = rows.map(evaluate);
  const overall = summarize(grading);
  const sections = sectionsData.map(({ letter, name, tasks }) => {
    return { name: letter + '. ' + name, ...summarize(grading.filter(row => row.q.section === letter)) };
  });
  return { overall, sections, score: overall.max ? Math.round(overall.earned / overall.max * 100) / 10 : 0 };
}

function renderSolutions() {
  const title = node('h2', 'Lời giải');
  title.id = 'solutions-title';
  
  const panel = byId('solutions');
  panel.replaceChildren(title);
  for (const result of grading) {
    const { q, status } = result;
    const item = node('article', undefined, 'question solution-item question-' + status);
    item.append(node('h3', 'Câu ' + q.label + (q.label !== String(q.id) ? ' · Mục ' + q.id : '')));
    addQuestionContext(item, q, true);
    if (q.options?.length) {
      const options = node('div', undefined, 'options');
      q.options.forEach((text, index) => options.append(richBlock('div', q.labels[index] + '. ' + text)));
      item.append(options);
    }
    if (q.starter) item.append(node('p', q.starter, 'prompt'));
    item.append(buildReview(result));
    panel.append(item);
  }
}

const byId = id => document.getElementById(id);
const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const scaledScoreFormat = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const points = value => numberFormat.format(value / 100);
const rows = [];
const audioPlayers = [];
let student = null;
let submitted = false;
let grading = [];
let resultSummary = null;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, action, className) {
  const control = node('button', text, className);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function buildChoice(row, options) {
  const group = node('div', undefined, 'options');
  options.forEach((option, index) => {
    const radio = node('input');
    radio.type = 'radio';
    radio.name = row.field.id;
    radio.value = letters[index];
    radio.addEventListener('change', changed);
    const caption = node('span');
    caption.append(node('strong', row.q.labels[index] + '. '));
    richText(caption, option);
    const label = node('label', undefined, 'choice');
    label.append(radio, caption);
    group.append(label);
  });
  const inputs = [...group.querySelectorAll('input')];
  row.inputs = inputs;
  row.read = () => inputs.find(input => input.checked)?.value ?? '';
  row.restore = value => {
    const match = inputs.find(input => input.value === value);
    if (match) match.checked = true;
  };
  row.field.append(group);
}

function audioTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function buildPlayer(track) {
  const panel = node('div', undefined, 'audio-player');
  const audio = node('audio');
  audio.preload = 'metadata';
  audio.src = 'assets/audio/' + track.file;
  const start = track.clip?.start ?? 0;
  const end = () => Math.min(audio.duration, track.clip?.end ?? Infinity);
  if (start) audio.addEventListener('loadedmetadata', () => seek(start), { once: true });
  const controls = node('div', undefined, 'track-buttons');
  const error = node('p', undefined, 'audio-error');
  error.hidden = true;
  error.setAttribute('role', 'status');
  function showError(text) {
    error.textContent = text;
    error.hidden = false;
  }
  async function play() {
    try {
      error.hidden = true;
      if (audio.currentTime < start || audio.currentTime >= end() - .05) seek(start);
      await audio.play();
    } catch (problem) {
      if (problem.name !== 'AbortError') showError('Tệp nghe chưa phát được. Kiểm tra thư mục assets/audio cạnh tệp HTML.');
    }
  }
  function seek(seconds) {
    if (Number.isFinite(audio.duration)) audio.currentTime = Math.max(start, Math.min(end(), seconds));
  }
  const toggle = button('▶ Phát', () => audio.paused ? play() : audio.pause(), 'primary');
  const back = button('−5 giây', () => seek(audio.currentTime - 5));
  const forward = button('+5 giây', () => seek(audio.currentTime + 5));
  const restart = button('↺ Từ đầu', () => {
    seek(start);
    play();
  });
  back.setAttribute('aria-label', 'Tua lùi 5 giây');
  forward.setAttribute('aria-label', 'Tua tiến 5 giây');
  restart.setAttribute('aria-label', 'Phát lại từ đầu');
  controls.append(toggle, back, forward, restart);
  const progress = node('input');
  progress.type = 'range';
  progress.min = 0;
  progress.step = 0.1;
  progress.value = 0;
  progress.max = 0;
  progress.setAttribute('aria-label', 'Tiến trình ' + track.title);
  progress.addEventListener('input', () => seek(start + Number(progress.value)));
  const time = node('span', '0:00 / 0:00');
  const timeLabel = node('div', undefined, 'track-progress');
  timeLabel.append(node('span', 'Tiến trình'), time);
  const volume = node('input');
  volume.type = 'range';
  volume.min = 0;
  volume.max = 1;
  volume.step = 0.05;
  volume.value = 1;
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  const volumeLabel = node('label');
  volumeLabel.append(node('span', 'Âm lượng'), volume);
  const speed = node('select');
  [0.75, 1, 1.25].forEach(rate => {
    const option = node('option', rate + '×');
    option.value = rate;
    speed.append(option);
  });
  speed.value = 1;
  speed.addEventListener('change', () => { audio.playbackRate = Number(speed.value); });
  const speedLabel = node('label');
  speedLabel.append(node('span', 'Tốc độ'), speed);
  const settings = node('div', undefined, 'track-settings');
  settings.append(volumeLabel, speedLabel);
  function refreshTime() {
    const limit = end();
    if (track.clip?.end && audio.currentTime >= limit && !audio.paused) {
      audio.pause();
      seek(limit);
    }
    const relativeTime = Math.max(0, audio.currentTime - start);
    const duration = Number.isFinite(limit) ? Math.max(0, limit - start) : 0;
    progress.max = duration;
    progress.value = relativeTime;
    time.textContent = audioTime(relativeTime) + ' / ' + audioTime(duration);
  }
  for (const event of ['loadedmetadata', 'timeupdate', 'durationchange']) audio.addEventListener(event, refreshTime);
  audio.addEventListener('play', () => {
    audioPlayers.forEach(player => {
      if (player.audio !== audio) player.audio.pause();
    });
    toggle.textContent = 'Ⅱ Tạm dừng';
  });
  for (const event of ['pause', 'ended']) audio.addEventListener(event, () => { toggle.textContent = '▶ Phát'; });
  audio.addEventListener('volumechange', () => { volume.value = audio.volume; });
  audio.addEventListener('error', () => showError('Không tìm thấy hoặc không đọc được tệp nghe ' + track.title + '.'));
  panel.append(node('h5', track.title), audio, controls, timeLabel, progress, settings, error);
  audioPlayers.push({ audio, panel, track });
  return panel;
}

function showTranscripts() {
  for (const { panel, track } of audioPlayers) {
    const details = node('details', undefined, 'transcript');
    const summary = node('summary', 'Hiện lời thoại · ' + track.title);
    details.append(summary);
    details.addEventListener('toggle', () => {
      summary.textContent = (details.open ? 'Ẩn' : 'Hiện') + ' lời thoại · ' + track.title;
    });
    track.lines.forEach(([ids, text]) => {
      const line = node('p');
      const words = node(ids.length ? 'mark' : 'span', text, ids.length ? 'evidence' : undefined);
      words.lang = 'en';
      line.append(words);
      if (ids.length) line.append(node('span', 'Câu ' + ids.join(', '), 'evidence-label'));
      details.append(line);
    });
    if (track.warning) details.append(node('p', track.warning, 'muted'));
    panel.after(details);
  }
}

function changed() {
  if (submitted || !student) return;
  showProgress();
  saveAttempt();
}

function countAnswered() {
  return rows.filter(row => {
    const answer = row.read();
    if (row.q.chips) return answer.length === row.q.chips.length;
    if (row.q.fields > 1) return answer.split(' | ').length === row.q.fields && answer.split(' | ').every(Boolean);
    return answer.length > 0;
  }).length;
}

function showProgress() {
  const answered = countAnswered();
  byId('progress').textContent = 'Đã làm ' + answered + '/' + rows.length + ' · Chưa làm ' + (rows.length - answered);
}

function saveAttempt() {
  const data = JSON.stringify({ student, submitted, answers: rows.map(row => row.read()), result: resultSummary });
  try {
    localStorage.setItem(storageKey, data);
  } catch {
    try { sessionStorage.setItem(storageKey, data); } catch { /* Continue without storage. */ }
    return;
  }
  try { sessionStorage.removeItem(storageKey); } catch { /* Legacy storage may be unavailable. */ }
}

const exam = byId('exam');
const examNav = exam.querySelector('.statusbar');
function updateExamNavHeight() {
  exam.style.setProperty('--exam-nav-height', examNav.getBoundingClientRect().height + 'px');
}
new ResizeObserver(updateExamNavHeight).observe(examNav);

function openExam(moveFocus) {
  byId('student-name').value = student.name;
  byId('student-class').value = student.className;
  byId('student-teacher').value = student.teacher ?? '';
  byId('welcome').hidden = true;
  byId('exam-page').hidden = false;
  byId('work-identity').textContent = [student.name, 'Lớp ' + student.className, student.teacher && 'GVCN ' + student.teacher].filter(Boolean).join(' · ');
  buildExam();
  exam.hidden = false;
  showProgress();
  updateExamNavHeight();
  if (moveFocus) byId('part-A').querySelector('h3').focus();
}


function pair(list, label, text, className) {
  const entry = node('div');
  entry.append(node('dt', label), node('dd', text, className));
  list.append(entry);
}

function makeTable(caption, headers, className) {
  const table = node('table', undefined, className);
  const head = node('thead');
  const headerRow = node('tr');
  headers.forEach(text => {
    const item = node('th', text);
    item.scope = 'col';
    headerRow.append(item);
  });
  head.append(headerRow);
  const body = node('tbody');
  table.append(node('caption', caption), head, body);
  return { table, body };
}

function appendTableRow(body, values) {
  const row = node('tr');
  for (const value of values) {
    const cell = node('td');
    cell.append(value);
    row.append(cell);
  }
  body.append(row);
}

function summarize(results) {
  const totals = { correct: 0, wrong: 0, blank: 0, pending: 0, earned: 0, max: 0 };
  for (const { status, score, max } of results) {
    totals[status] += 1;
    totals.earned += score;
    totals.max += max;
  }
  return totals;
}

function renderResults() {
  const { overall, sections, score } = resultSummary;
  const brand = node('div', undefined, 'report-header');
  const logo = node('img');
  logo.src = 'assets/ht-logo.webp';
  logo.alt = 'Logo HT English Center';
  const brandText = node('div');
  brandText.append(node('strong', 'HT English Center'), node('p', 'Điện thoại 0962240866', 'muted'));
  brand.append(logo, brandText);
  const title = node('h2', document.querySelector('.title-area h1').textContent, 'report-title');
  title.id = 'results-title';
  const card = node('div', undefined, 'report-card');
  const identity = node('div');
  identity.append(title, node('p', 'Đề số ' + EXAM.number, 'muted'), node('p', 'Họ và tên: ' + student.name),
    node('p', 'Lớp: ' + student.className), node('p', 'Ngày làm bài: ' + student.date, 'muted'));
  if (student.teacher) identity.append(node('p', 'Giáo viên chủ nhiệm: ' + student.teacher));
  const scoreText = scaledScoreFormat.format(score);
  const scoreCard = node('div', undefined, 'score');
  scoreCard.setAttribute('role', 'img');
  scoreCard.setAttribute('aria-label', 'Tổng điểm ' + scoreText + ' trên 10');
  const strokes = node('span', undefined, 'score-strokes');
  strokes.setAttribute('aria-hidden', 'true');
  strokes.append(node('i'), node('i'));
  scoreCard.append(node('span', scoreText, 'grade-ink'), strokes, node('span', '/ 10', 'score-scale'));
  card.append(identity, scoreCard);

  const remarks = [[9, 'Excellent! Well done!'], [8, 'Very good!'], [7, 'Good job!'],
    [5, 'Keep practicing!'], [0, 'Keep trying! You can do it!']];
  const comment = node('p', remarks.find(([threshold]) => score >= threshold)[1], 'report-comment');
  comment.lang = 'en';
  const metrics = node('div', undefined, 'metrics');
  for (const type of statusKeys) {
    if (type === 'pending' && !overall.pending) continue;
    metrics.append(node('span', statuses[type] + ' ' + overall[type], type));
  }
  const sectionTable = makeTable('Kết quả theo phần', ['Phần', 'Đúng', 'Sai', 'Chưa làm', ...(overall.pending ? ['Chờ xác minh'] : []), 'Điểm gốc'], 'section-stats');
  for (const { name, correct, wrong, blank, pending, earned, max } of sections) {
    appendTableRow(sectionTable.body, [name, String(correct), String(wrong), String(blank), ...(overall.pending ? [String(pending)] : []), points(earned) + ' / ' + points(max)]);
  }
  const detail = makeTable('Câu trả lời và đáp án', ['Câu', 'Em trả lời', 'Đáp án', 'Kết quả'], 'result-detail');
  for (const result of grading) {
    appendTableRow(detail.body, [result.q.label === String(result.id) ? result.q.label : result.q.label + ' (' + result.id + ')', result.answer || '—', result.expected, node('span', statuses[result.status], result.status)]);
  }
  metrics.append(node('span', 'Hoàn thành ' + Math.round(countAnswered() * 100 / rows.length) + '%'));
  byId('results').replaceChildren(brand, card, comment, metrics, sectionTable.table, detail.table);
  if (overall.pending) metrics.after(node('p', 'Các câu chờ xác minh không tính vào điểm quy đổi.', 'muted'));
}

function finish(freshSubmission) {
  submitted = true;
  resultSummary = gradeAttempt();
  document.querySelectorAll('.question input, .question .order button, .truth-table input').forEach(control => { control.disabled = true; });
  audioPlayers.forEach(({ audio }) => audio.pause());
  byId('submit').hidden = true;
  byId('view-results').hidden = false;
  byId('progress').textContent = 'Đã nộp bài';
  showTranscripts();
  grading.forEach(showReview);
  renderResults();
  renderSolutions();
  saveAttempt();
  openResult(freshSubmission);
}

byId('student-form').addEventListener('submit', event => {
  event.preventDefault();
  if (student) return;
  const name = byId('student-name').value.trim();
  const className = byId('student-class').value.trim();
  const teacher = byId('student-teacher').value.trim();
  if (!name || !className || !teacher) {
    byId('student-error').hidden = false;
    byId(!name ? 'student-name' : !className ? 'student-class' : 'student-teacher').focus();
    return;
  }
  student = { name, className, teacher, date: dateFormat.format(new Date()) };
  openExam(true);
  saveAttempt();
});

const resultScreen = byId('result-screen');
function showResultPanel(showSolutions) {
  byId('results').classList.remove('write-score');
  byId('results').hidden = showSolutions;
  byId('solutions').hidden = !showSolutions;
  byId('result-tab').setAttribute('aria-pressed', String(!showSolutions));
  byId('solution-tab').setAttribute('aria-pressed', String(showSolutions));
  resultScreen.scrollTop = 0;
}

function openResult(animate = false) {
  if (resultScreen.open || !submitted) return;
  showResultPanel(false);
  audioPlayers.forEach(({ audio }) => audio.pause());
  resultScreen.showModal();
  if (animate) byId('results').classList.add('write-score');
}

byId('result-tab').addEventListener('click', () => {
  if (byId('results').hidden) showResultPanel(false);
});
byId('solution-tab').addEventListener('click', () => showResultPanel(true));
byId('view-results').addEventListener('click', () => openResult());
byId('return-to-exam').addEventListener('click', () => resultScreen.close());
resultScreen.addEventListener('close', () => {
  byId('results').classList.remove('write-score');
  if (submitted && !resultScreen.open) byId('view-results').focus({ preventScroll: true });
});

const confirmation = byId('confirmation');
let confirmedAction;
function askConfirmation(title, message, warning, label, action) {
  byId('confirm-title').textContent = title;
  byId('confirm-summary').textContent = message;
  byId('confirm-warning').textContent = warning;
  byId('confirm-submit').textContent = label;
  confirmedAction = action;
  confirmation.showModal();
}

byId('submit').addEventListener('click', () => {
  if (submitted) return;
  const answered = countAnswered();
  const remaining = rows.length - answered;
  const message = 'Đã làm ' + answered + '/' + rows.length + ' câu.'
    + (remaining ? ' Còn ' + remaining + ' câu chưa làm.' : '');
  askConfirmation('Xác nhận nộp bài', message,
    'Sau khi nộp, câu trả lời sẽ được khóa.', 'Xác nhận nộp', () => finish(true));
});
function confirmReset() {
  askConfirmation('Xác nhận làm lại', 'Em có muốn xóa đáp án và kết quả của lần làm bài hiện tại?',
    'Thông tin học sinh sẽ được giữ lại.', 'Làm lại bài', () => {
      if (resultScreen.open) resultScreen.close();
      resetAttempt();
    });
}
byId('reset-exam').addEventListener('click', confirmReset);
byId('reset-result').addEventListener('click', confirmReset);
byId('cancel-submit').addEventListener('click', () => confirmation.close());
byId('confirm-submit').addEventListener('click', () => {
  if (!confirmation.open) return;
  confirmation.close();
  confirmedAction();
});

function resetAttempt() {
  submitted = false;
  grading = [];
  resultSummary = null;
  student.date = dateFormat.format(new Date());
  audioPlayers.forEach(({ audio }) => audio.pause());
  audioPlayers.length = 0;
  rows.length = 0;
  byId('sections').replaceChildren();
  byId('section-nav').replaceChildren();
  byId('results').replaceChildren();
  byId('solutions').replaceChildren();
  byId('submit').hidden = false;
  byId('view-results').hidden = true;
  openExam(true);
  saveAttempt();
}

function readAttempt(storage, key = storageKey) {
  try {
    return JSON.parse(window[storage].getItem(key));
  } catch {
    return null;
  }
}

function savedAttempt(key) {
  const saved = readAttempt('localStorage', key) ?? readAttempt('sessionStorage', key);
  if (saved?.student?.name && saved.student.className && Array.isArray(saved.answers)) return saved;
}

function resumeAttempt(saved, identity) {
  student = identity ? { ...saved.student, name: identity.name, className: identity.className } : saved.student;
  byId('exam-resume').hidden = true;
  openExam(true);
  rows.forEach((row, index) => row.restore(saved.answers[index]));
  if (saved.submitted) finish(false);
  else showProgress();
}

function initializeManualAttempt() {
  const saved = savedAttempt(legacyStorageKey);
  if (!saved) return;
  const panel = byId('exam-resume');
  panel.hidden = false;
  byId('student-form').hidden = true;
  byId('resume-description').textContent =
    saved.student.name + (saved.submitted ? ' · Đã nộp bài' : ' · Có bài đang làm');
  function startSaved() {
    student = saved.student;
    panel.hidden = true;
    openExam(true);
  }
  byId('resume-exam').addEventListener('click', () => resumeAttempt(saved));
  byId('restart-saved-exam').addEventListener('click', () => {
    askConfirmation('Xác nhận làm lại', 'Em có muốn xóa đáp án và kết quả đã lưu?', '',
      'Làm lại bài', () => { startSaved(); saveAttempt(); });
  });
}

function openStudentPilotExam(identity) {
  if (!identity) {
    initializeManualAttempt();
    return;
  }
  storageKey = `${legacyStorageKey}:${identity.uid}`;
  const legacy = savedAttempt(legacyStorageKey);
  const sameStudent = legacy?.student.name === identity.name && legacy.student.className === identity.className;
  const saved = savedAttempt(storageKey) ?? (sameStudent ? legacy : undefined);
  if (saved) {
    resumeAttempt(saved, identity);
  } else {
    student = { name: identity.name, className: identity.className, teacher: '', date: dateFormat.format(new Date()) };
    openExam(true);
  }
  saveAttempt();
}

if (!document.querySelector('[data-student-worksheet]')) initializeManualAttempt();
