/* End-of-term presentation only. Answer evaluation and progress stay in the shared controller. */
(() => {
  const $ = id => document.getElementById(id);
  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  }
  function content(html) {
    const node = document.createElement('template');
    node.innerHTML = html ?? '';
    return node.content;
  }
  const clean = value => value.replace(/\s+/gu, ' ').trim();
  const plain = html => clean(content(html).textContent);
  const literal = value => value.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');

  function mark(root, phrase, className, entirePhrase = false) {
    if (!phrase || !root.textContent) return false;
    const expression = phrase.trim().split(/\s+/u).map(literal).join('\\s+');
    if (!expression) return false;
    const search = entirePhrase ? expression : '(?<![\\p{L}\\p{N}])' + expression + '(?![\\p{L}\\p{N}])';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.length && !node.parentElement?.closest('mark, script, style')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    let text = '';
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      nodes.push({node, start: text.length, end: text.length + node.length});
      text += node.textContent;
    }
    const matches = [...text.matchAll(new RegExp(search, 'giu'))];
    for (const match of matches.reverse()) {
      const stop = match.index + match[0].length;
      for (const {node, start, end} of nodes) {
        const left = Math.max(match.index, start), right = Math.min(stop, end);
        if (left >= right) continue;
        const range = document.createRange();
        range.setStart(node, left - start);
        range.setEnd(node, right - start);
        const marker = element('mark', '', className);
        range.surroundContents(marker);
      }
    }
    return matches.length > 0;
  }

  function splitNotes(html) {
    const documentNotes = content(html);
    const translation = [], evidence = [];
    // Keep the formatting and inline markup of the original explanations.
    for (const block of documentNotes.querySelectorAll('p, li')) {
      const line = clean(block.textContent);
      const match = line.match(/^(Dịch nghĩa|Dẫn chứng)\s*:\s*(.+)$/iu);
      if (!match) continue;
      if (match[1].toLocaleLowerCase('vi') === 'dịch nghĩa') translation.push(match[2]);
      else evidence.push(match[2]);
      block.remove();
    }
    return {translation, evidence, explanation: documentNotes};
  }

  function section(parent, title, fragment, className) {
    const item = element('div', '', 'explanation-item' + (className ? ' ' + className : ''));
    item.append(element('h3', title), fragment);
    parent.append(item);
    return item;
  }

  function renderKeywords(parent, words, questionNodes) {
    if (!words?.length) return;
    const list = element('dl', '', 'hki-words');
    for (const {term, meaning, clue} of words) {
      list.append(element('dt', term), element('dd', (clue ? 'Dấu hiệu · ' : 'Từ vựng · ') + meaning));
      for (const node of questionNodes) mark(node, term, 'hki-keyword');
    }
    section(parent, 'Từ khóa quan trọng', list);
  }

  function renderDetails(parent, notes, question) {
    const details = element('details', '', 'hki-study-details');
    const {rule, examples, pronunciation, distractors} = notes;
    if (rule) {
      const box = element('div', '', 'hki-rule');
      box.append(element('strong', rule.name), element('p', rule.formula, 'hki-formula'), element('p', rule.usage));
      section(details, 'Kiến thức cần nhớ', box);
    }
    if (pronunciation?.length) {
      const list = element('ul', '', 'hki-pronunciation');
      for (const item of pronunciation) {
        const row = element('li');
        row.append(element('strong', item.word + ' '), element('span', item.ipa),
          element('mark', item.focus, 'hki-keyword'), element('small', item.note));
        list.append(row);
      }
      section(details, 'Phát âm và trọng âm', list);
    }
    if (distractors) section(details, 'Phân tích phương án', element('p', distractors));
    if (question.knowledge) section(details, 'Ghi chú nguồn', content(question.knowledge));
    if (examples?.length) {
      const group = element('div', '', 'hki-examples');
      for (const [original, translation] of examples) {
        const line = element('div');
        const english = element('p', original);
        english.lang = 'en';
        line.append(english, element('p', translation, 'hki-example-translation'));
        group.append(line);
      }
      section(details, 'Ví dụ vận dụng', group);
    }
    if (details.childElementCount) {
      details.prepend(element('summary', 'Xem giải thích chi tiết'));
      parent.append(details);
    }
  }

  const lesson = (source, question) => window.HT_HKI_NOTES?.exams?.[source.exam.id]?.[question.id] ?? {};
  function prepare(source) {
    for (const question of source.questions) {
      const change = lesson(source, question).correction;
      if (!change || question.previousGrade) continue;
      question.previousGrade = {accepted: question.accepted, autoGrade: question.autoGrade};
      if (change.pending) {
        question.autoGrade = false;
        question.teacherFlags = [...question.teacherFlags, change.reason];
      } else if (change.option) {
        const option = question.options.find(item => item.value === change.option);
        question.accepted = [option.value];
        question.answerLabel = option.value + '. ' + option.html;
      } else {
        question.accepted = change.accepted;
        question.answerLabel = element('span', change.accepted.join(' / ')).innerHTML;
      }
    }
  }

  function mount(source) {
    const navigation = document.querySelector('#play .question-navigation');
    if (!navigation) return null;
    const primary = $('check-answer');
    const next = $('next-question');
    navigation.classList.add('hki-navigation');
    navigation.setAttribute('role', 'group');
    navigation.setAttribute('aria-label', 'Điều hướng câu hỏi');
    next.hidden = true;
    navigation.append(primary);

    const excerpt = (question, notes) => notes.evidence || splitNotes(question.explainHtml).evidence[0];

    return {
      plain,
      markPassage(question, passage) {
        const notes = lesson(source, question);
        if((question.autoGrade || notes.correction) && question.section==='part-C'){
          mark(passage,excerpt(question,notes),'hki-evidence',true);
        }
      },
      updateNavigation({locked, final, disabled}) {
        primary.disabled = disabled;
        primary.dataset.hkiAdvance = String(locked);
        primary.textContent = locked ? (final ? 'Xem kết quả →' : 'Câu tiếp theo →') : 'Kiểm tra đáp án ✓';
      },
      render(question, pending, historic) {
        const parent = element('div', '', 'hki-explanation');
        $('explanation-content').prepend(parent);
        const data = window.HT_HKI_NOTES;
        const record = lesson(source, question);
        const rule = data?.topics?.[record.topic];
        const notes = rule ? {...record, rule, examples:[rule.example]} : record;
        const {translation, evidence, explanation} = splitNotes(question.explainHtml);
        const uncertain = pending || notes.correction?.pending;
        if(historic)parent.append(element('p','Kết quả và XP đã lưu theo khóa cũ được giữ. Xem lời giải cập nhật dưới đây.','teacher-note'));
        const answer = section(parent, uncertain ? 'Đáp án ghi trong đề · chờ xác minh' : 'Đáp án đúng / câu mẫu',
          content(question.answerLabel), uncertain ? 'hki-pending-answer' : 'hki-correct-answer');
        const completed=notes.completed && !uncertain ? element('p',notes.completed) : null;
        if(completed){
          completed.lang='en';
          section(parent,'Câu hoàn chỉnh',completed);
        }
        const translated = notes.translation || translation.join(' ');
        if (translated && (!uncertain || notes.correction)) section(parent, 'Dịch nghĩa', element('p', translated));
        if (!uncertain) renderKeywords(parent, notes.keywords, [$('prompt'), answer, completed].filter(Boolean));
        if (notes.correction) section(parent, uncertain?'Vì sao cần xác minh?':'Tại sao chọn đáp án này?',element('p',notes.correction.reason));
        else if (explanation.textContent.trim()) section(parent, 'Tại sao chọn đáp án này?', explanation);

        const verified = notes.evidence || evidence[0];
        const target = question.section === 'part-A' ? $('transcript-content') : question.section === 'part-C' ? $('passage-content') : null;
        if ((!uncertain || notes.correction) && target && mark(target, verified, 'hki-evidence', true)) {
          const quote = element('blockquote', verified);
          quote.lang = 'en';
          const body = element('div');
          body.append(quote);
          if (notes.evidenceTranslation) body.append(element('p', notes.evidenceTranslation, 'hki-example-translation'));
          section(parent, question.section === 'part-A' ? 'Dẫn chứng trong bản chép lời' : 'Dẫn chứng trong bài đọc', body);
        }
        if (!uncertain) renderDetails(parent, notes, question);
      }
    };
  }
  window.HTHkiLearning = {mount,prepare};
})();
