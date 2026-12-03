function initTeacherPrint(EXAM, PRINT_LAYOUT) {
  if (document.documentElement.dataset.examMode !== 'teacher') return;

  const byId = id => document.getElementById(id);
  const letters = 'ABCD';
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function richText(element, text) {
    const stack = [element];
    const entities = { amp: '&', lt: '<', gt: '>' };
    for (const part of text.split(/(<\/?[ubi]>)/)) {
      if (/^<[ubi]>$/.test(part)) {
        const tag = node(part[1]);
        stack.at(-1).append(tag);
        stack.push(tag);
      } else if (/^<\/[ubi]>$/.test(part)) {
        if (stack.length > 1) stack.pop();
      } else {
        stack.at(-1).append(part.replace(/&(amp|lt|gt);/g, (_, value) => entities[value]));
      }
    }
  }
  function richBlock(tag, text, className) {
    const element = node(tag, undefined, className);
    richText(element, text);
    return element;
  }
  function buildSourceTable([labels, entries]) {
    const table = node('table', undefined, 'source-table');
    const heading = table.createTHead().insertRow();
    labels.forEach(label => heading.append(richBlock('th', label)));
    const row = table.createTBody().insertRow();
    entries.forEach(lines => {
      const cell = row.insertCell();
      lines.forEach(line => cell.append(richBlock('p', line)));
    });
    return table;
  }

  const root = byId('teacher-print');
  const form = byId('paper-options-form');
  const open = byId('open-paper-options');
  const select = byId('paper-count');
  const preview = byId('paper-preview');
  const controls = byId('paper-preview-controls');
  const print = byId('print-paper');
  const status = byId('paper-status');
  const keys = byId('paper-keys');
  const source = PRINT_LAYOUT;
  const counts = [1, 2, 4];
  const moves = { 3: ['ABC', 'BCA', 'CAB', 'CBA'], 4: ['ABCD', 'BDAC', 'CADB', 'DCBA'] };
  let busy = false;

  const choiceSafe = q => q.type === 'choice' && !q.pending &&
    ['ABC', 'ABCD'].includes(q.labels?.join('')) && !source.fixedOptions.includes(q.id);

  function reorder(list, code) {
    if (!code || list.length < 2) return list;
    if (list.length === 2) return code % 2 ? [...list].reverse() : list;
    if (list.length === 3 && code === 3) return [...list].reverse();
    const shift = code % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }

  function tasksFor(section, code) {
    const tasks = [...section.tasks];
    // Some source files put the second sentence-order item in an untitled record.
    if (section.letter === 'D' && tasks[1] && !tasks[1].title && tasks[1].questions.every(q => q.type === 'order')) {
      tasks.splice(0, 2, { ...tasks[0], questions: [...tasks[0].questions, ...tasks[1].questions] });
    }
    return tasks.map(task => {
      const mayMove = q => section.letter === 'B' ? source.vocabulary.includes(q.id) :
        section.letter === 'D' && !q.pending && !q.subheading && ['order', 'rewrite'].includes(q.type);
      const movable = reorder(task.questions.filter(mayMove), code);
      let index = 0;
      return { ...task, rows: task.questions.map(slot => ({ label: slot.label, q: mayMove(slot) ? movable[index++] : slot })) };
    });
  }

  function optionsFor(q, code) {
    // Online grading stores the option position, including T/F and a source
    // item whose printed labels appear in the order A, C, B, D.
    const gradingKeys = ['choice', 'tf'].includes(q.type) ? q.keys.map(key => q.labels[letters.indexOf(key)]) : q.keys;
    if (!code || q.section === 'D' || !choiceSafe(q)) return { options: q.options, keys: gradingKeys, official: q.official };
    const order = [...moves[q.labels.length][q.id % 2 ? code : 4 - code]];
    const mapped = label => q.labels[order.indexOf(label)];
    return { options: order.map(label => q.options[q.labels.indexOf(label)]), keys: gradingKeys.map(mapped), official: mapped(q.official) };
  }

  function ruledLine(text, punctuation) {
    const line = node('p', text, 'paper-rule');
    line.append(node('span'));
    if (punctuation) line.append(punctuation);
    return line;
  }

  function questionFor(q, code, label) {
    const item = node('div', undefined, 'paper-question');
    item.dataset.question = q.id;
    item.dataset.printNumber = label;
    const { options, keys, official } = optionsFor(q, code);
    const prompt = node('p', undefined, 'paper-prompt');
    prompt.append(node('b', label + '. '));
    const onlyNumber = !q.prompt || new RegExp('^<b>Question ' + q.label + '</b>$').test(q.prompt);
    const promptText = source.grade !== 6 && EXAM.number === '05' && q.id === 31 ? q.prompt.replace(/\s+Trang 3\/4\s*$/, '') : q.prompt;
    if (!onlyNumber) richText(prompt, promptText);
    item.append(prompt);
    if (q.notice) {
      const notice = node('div', undefined, 'paper-sign');
      q.notice.forEach(text => notice.append(richBlock('p', text)));
      item.append(notice);
    }
    for (const filename of q.images ?? []) {
      const img = node('img');
      img.alt = 'Hình minh họa câu ' + label;
      img.src = 'assets/images/de-' + EXAM.number + '/' + filename;
      item.append(img);
    }
    if (options?.length && q.type !== 'tf') {
      const choices = node('div', undefined, 'paper-options');
      const maxLength = Math.max(...options.map(text => richBlock('span', text).textContent.trim().length));
      const columns = q.type === 'order' ? 1 : maxLength <= 26 ? options.length : 2;
      choices.style.setProperty('--option-columns', columns);
      options.forEach((text, index) => {
        const option = node('p');
        option.dataset.option = q.labels[index];
        option.append(node('b', q.labels[index] + '. '));
        const optionText = source.grade !== 6 && EXAM.number === '05' && q.id === 12 ? text.replace(/\s+MÔN: TIẾNG ANH LỚP 7[\s\S]*$/, '') : text;
        richText(option, optionText);
        choices.append(option);
      });
      if (onlyNumber && columns === options.length) item.classList.add('paper-question-inline');
      item.append(choices);
    }
    if (q.type === 'rewrite' || (q.type === 'gap' && !/_{2,}|\u2026{2,}|\.{4,}/.test(q.prompt)) ||
        (q.type === 'order' && !options?.length && !/_{8,}|\u2026{5,}|\.{8,}/.test(q.prompt))) {
      item.append(ruledLine(q.starter ?? '', q.givenPunctuation));
    }
    return { item, answer: q.pending ? official + ' · Chờ xác minh' : keys.join(' / ') };
  }

  function addTask(section, task, code, answers) {
    const group = node('div', undefined, 'paper-task');
    if (task.title) group.append(node('h4', task.title));
    const context = [...(task.reference ?? []), ...task.passage];
    if (context.length) {
      const passage = node('div', undefined, 'paper-passage');
      context.forEach(text => passage.append(richBlock('p', text)));
      group.append(passage);
    }
    if (task.table) group.append(buildSourceTable(task.table));
    task.example.forEach(text => group.append(richBlock('p', text, 'paper-example')));
    if (task.after) group.append(richBlock('h4', task.after));
    let truthRows;
    for (const { label, q } of task.rows) {
      if (q.subheading) group.append(node('h5', q.subheading));
      const { item, answer } = questionFor(q, code, label);
      if (q.type === 'tf') {
        if (!truthRows) {
          const table = node('table', undefined, 'paper-true-false');
          const header = node('tr');
          ['Statements', ...q.labels].forEach(label => header.append(node('th', label)));
          const head = node('thead');
          head.append(header);
          truthRows = node('tbody');
          table.append(head, truthRows);
          group.append(table);
        }
        const row = node('tr');
        const promptCell = node('td');
        promptCell.append(item);
        row.append(promptCell, node('td'), node('td'));
        truthRows.append(row);
      } else {
        truthRows = undefined;
        group.append(item);
      }
      answers.push({ section, label, answer });
    }
    return group;
  }

  function pageFor(section, index, variant, code, answers) {
    const page = node('article', undefined, 'exam-paper');
    page.dataset.section = section.letter;
    page.dataset.school = EXAM.number;
    if (source.grade) page.dataset.grade = source.grade;
    page.dataset.code = code;
    page.setAttribute('aria-label', 'Mã đề ' + code + ', trang ' + (index + 1) + ' trên 4');
    const header = node('header', undefined, 'paper-heading');
    const topline = node('div', undefined, 'paper-heading-top');
    topline.append(node('span', source.authority || EXAM.school.toLocaleUpperCase('vi')), node('strong', 'MÃ ĐỀ ' + code));
    header.append(topline, node('h2', source.title));
    if (!index) header.append(node('p', source.subject));
    page.append(header);
    if (!index) {
      const identity = node('div', undefined, 'paper-identity');
      const fields = node('div', undefined, 'paper-identity-fields');
      ['Họ và tên', 'Lớp', 'Số báo danh'].forEach(text => fields.append(ruledLine(text)));
      identity.append(node('p', 'Thời gian làm bài: 60 phút'), fields);
      page.append(identity);
    }
    const body = node('section', undefined, 'paper-part');
    body.append(node('h3', source.sections[index]));
    section.lead.forEach(text => body.append(richBlock('p', text)));
    tasksFor(section, variant).forEach((task, i) => body.append(addTask(section.letter + '.' + (i + 1), task, variant, answers)));
    page.append(body);
    if (section.letter === 'D') {
      const lines = node('div', undefined, 'paper-extra-writing');
      lines.setAttribute('aria-label', 'Bốn dòng kẻ viết thêm');
      for (let i = 0; i < 4; i++) lines.append(node('span'));
      page.append(lines);
    }
    const footer = node('footer', undefined, 'paper-footer');
    footer.append(node('span', 'Mã đề ' + code), node('span', 'Trang ' + (index + 1) + '/4'));
    page.append(footer);
    return page;
  }

  function answerSheet(code, answers) {
    const result = node('section', undefined, 'paper-key-code');
    result.dataset.code = code;
    result.append(node('h2', 'Mã đề ' + code));
    let previousSection;
    let list;
    for (const { section, label, answer } of answers) {
      if (section !== previousSection) {
        result.append(node('h3', 'Phần ' + section.replace('.', ' · Nhóm ')));
        list = node('ul');
        result.append(list);
        previousSection = section;
      }
      const entry = node('li', label + '. ' + answer);
      entry.dataset.answer = answer;
      entry.dataset.number = label;
      list.append(entry);
    }
    return result;
  }

  function chooseCount() {
    if (busy) return;
    open.parentElement.hidden = controls.hidden = keys.hidden = true;
    keys.open = false;
    preview.replaceChildren();
    status.textContent = '';
    form.hidden = false;
    select.focus();
  }

  async function showPreview(event) {
    event.preventDefault();
    const count = Number(select.value);
    if (busy || !counts.includes(count)) return;
    busy = true;
    form.hidden = true;
    controls.hidden = keys.hidden = false;
    print.disabled = true;
    status.textContent = 'Đang chuẩn bị bản xem trước…';
    const pages = document.createDocumentFragment();
    const answerSheets = document.createDocumentFragment();
    for (let variant = 0; variant < count; variant++) {
      const code = String(variant + 1).padStart(3, '0');
      const answers = [];
      EXAM.sections.forEach((section, index) => pages.append(pageFor(section, index, variant, code, answers)));
      answerSheets.append(answerSheet(code, answers));
    }
    preview.replaceChildren(pages);
    byId('paper-key-list').replaceChildren(answerSheets);
    const images = await Promise.allSettled([...preview.querySelectorAll('img')].map(img => img.decode()));
    await document.fonts.ready;
    const missing = images.some(result => result.status === 'rejected');
    const overflow = [...preview.children].some(paper => {
      const content = paper.querySelector('.paper-part').getBoundingClientRect();
      const lines = paper.querySelector('.paper-extra-writing')?.getBoundingClientRect();
      const footer = paper.lastElementChild.getBoundingClientRect();
      const end = paper.getBoundingClientRect().bottom;
      return (lines ? lines.top : footer.top) - content.bottom < 7 || end - footer.bottom < 42;
    });
    print.disabled = missing || overflow;
    status.textContent = missing ? 'Không tải được hình. Kiểm tra thư mục assets.' :
      overflow ? 'Nội dung vượt khung A4 ở một trang. Kiểm tra bản xem trước.' :
      count + ' mã đề · ' + preview.children.length + ' trang A4. Kiểm tra rồi chọn In đề.';
    busy = false;
    byId('back-to-paper-options').focus();
  }

  const tracks = byId('paper-tracks');
  EXAM.sections[0].tasks.forEach((task, index) => {
    if (!task.audio) return;
    const player = node('audio');
    player.controls = true;
    player.preload = 'none';
    player.src = 'assets/audio/' + task.audio[0];
    tracks.append(node('p', task.audioTitle || 'Bài nghe ' + (index + 1)), player);
    for (const [label, seconds] of task.audioCues ?? []) {
      const cue = node('button', label);
      cue.type = 'button';
      cue.addEventListener('click', () => { player.currentTime = seconds; });
      tracks.append(cue);
    }
  });
  open.addEventListener('click', chooseCount);
  byId('back-to-paper-options').addEventListener('click', chooseCount);
  form.addEventListener('submit', showPreview);
  byId('preview-before-print').addEventListener('click', () => form.requestSubmit());
  print.addEventListener('click', () => window.print());
  root.hidden = false;
}

if (typeof EXAM !== 'undefined' && typeof PRINT_LAYOUT !== 'undefined') initTeacherPrint(EXAM, PRINT_LAYOUT);
