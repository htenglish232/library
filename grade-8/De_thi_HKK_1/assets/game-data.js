/* Load the original Grade 8 exam data before this adapter and the shared controller after it. */
(() => {
  'use strict';

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const kinds = {choice: 'choice', tf: 'choice', order: 'rearrange', gap: 'text', rewrite: 'text'};
  const icons = {A: '🎧', B: '⚡', C: '📖', D: '🧩'};
  const entities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  const escape = value => String(value).replace(/[&<>"']/g, char => entities[char]);
  const rich = value => escape(String(value).replace(/&(amp|lt|gt);/g, (_, key) => ({
    amp: '&', lt: '<', gt: '>'
  })[key])).replace(/&lt;(\/?[ubi])&gt;/g, '<$1>').replace(/\r?\n/g, '<br>');
  const paragraph = value => '<p>' + rich(value) + '</p>';
  const paragraphs = values => values.filter(Boolean).map(paragraph).join('');

  // Review notes apply to the game only. The source exam files remain the data of record.
  const review = {
    '03': {
      30: {
        readingContext: 'In short, just like in the real world, you need to be careful when (5)……………with strangers.',
        quote: 'In short, just like in the real world, you need to be careful when (5)……………with strangers.'
      }
    },
    '04': {
      3: {
        pending: true,
        translation: 'Theo bài nghe, người Nhật không cúi chào để làm việc nào?',
        note: 'Bài nghe nêu cả ba ý: chào hỏi, xin lỗi và đưa ra lời nhờ vả.',
        issue: 'Phương án C (ask for help) gần nghĩa với make a request hoặc ask someone a favour trong transcript. Không xác định được phương án duy nhất cho câu hỏi NOT.'
      }
    },
    '05': {
      1: {
        note: 'Engagement là đính hôn. Đây là nghi lễ duy nhất trong các phương án được nêu trong bài nghe. Transcript gọi đó là một nghi lễ quan trọng (an important ceremony), không dùng so sánh nhất.'
      }
    },
    '10': {
      29: {
        readingContext: 'Being on the mountaintops allows you to live far from (29) _________ .',
        quote: 'Being on the mountaintops allows you to live far from (29) _________ . The air you breathe is fresher.'
      },
      38: {
        allowMissingComma: true,
        issue: 'Các thẻ gốc không có dấu phẩy. Cách ghép bắt đầu bằng If vẫn được chấp nhận khi dùng đúng thứ tự từ.'
      }
    },
    '11': {
      32: {
        pending: true,
        translation: 'Truyền thống tặng quà trở nên phổ biến trên thế giới từ khi nào?',
        note: 'Bài đọc nói việc tặng quà đã tồn tại từ buổi đầu của loài người. Đó là thông tin về sự tồn tại của tập quán.',
        issue: 'Bài đọc không xác định thời điểm phong tục trở nên phổ biến trên toàn thế giới, nên đáp án B chỉ khớp với câu hỏi về thời điểm xuất hiện.'
      }
    }
  };

  function readQuestion(raw, section, context, track) {
    const kind = raw.fields > 1 ? 'multi-text' : kinds[raw.type];
    const isChoice = kind === 'choice';
    const options = isChoice ? raw.options.map((text, index) => ({
      value: raw.type === 'tf' ? raw.labels[index] : letters[index], html: rich(text)
    })) : [];
    // The original exam stores choice keys as A/B/... even for True/False rows.
    const accepted = isChoice ? raw.keys.map(key => options[letters.indexOf(key)].value) : raw.keys;
    const labels = raw.keys.map(key => {
      if (!isChoice) return key.replaceAll(' | ', ' / ');
      const index = letters.indexOf(key);
      return raw.labels[index] + '. ' + raw.options[index];
    });
    const officialIndex = raw.labels?.indexOf(raw.official) ?? -1;
    const official = officialIndex >= 0 ? raw.official + '. ' + raw.options[officialIndex] : raw.official;
    const starter = raw.starter && ('→ ' + raw.starter + ' ______' + (raw.givenPunctuation ?? ''));
    const images = (raw.images ?? []).map(file =>
      '<p><img src="assets/images/de-' + EXAM.number + '/' + encodeURIComponent(file) +
      '" alt="' + escape(raw.imageAlt || 'Hình minh họa của câu ' + raw.label) +
      '" style="max-width:100%;height:auto"></p>').join('');
    const printedChoices = kind === 'rearrange' && raw.options
      ? paragraphs(raw.options.map((option, index) => raw.labels[index] + '. ' + option)) : '';
    return {
      id: String(raw.id), number: raw.id, sourceNumber: raw.label, sourceType: raw.type, section, kind,
      promptHtml: paragraphs([raw.subheading, raw.prompt || raw.readingContext || 'Question ' + raw.label, starter]) + images + printedChoices,
      options, accepted, autoGrade: !raw.pending,
      answerLabel: rich(raw.pending ? official : labels.join(' / ')),
      explainHtml: paragraphs([
        raw.translation && 'Dịch nghĩa: ' + raw.translation, raw.note,
        raw.quote && 'Dẫn chứng: ' + raw.quote, !raw.pending && raw.issue
      ]),
      teacherFlags: raw.pending ? [raw.issue || 'Câu này đang chờ xác minh trong đề gốc.'] : [],
      context,
      ...(track ? {track: track.id} : {}),
      ...(kind === 'rearrange' ? {tokens: raw.chips, allowMissingComma: Boolean(raw.allowMissingComma)} : {}),
      ...(kind === 'multi-text' ? {inputCount: raw.fields, acceptedTuples: raw.keys.map(key => key.split(' | '))} : {}),
      ...(raw.gradingStarter ? {gradingStarter: raw.gradingStarter} : {})
    };
  }

  const {number, school, sections} = EXAM;
  const bank = {
    schemaVersion: 1,
    // The source reference and stable per-exam id also keep saved progress separate.
    exam: {
      id: 'grade8-hki-source-' + number, grade: 8, school: 'THCS ' + school, number: Number(number),
      title: 'Đề số ' + number + ' · Cuối học kỳ I · Tiếng Anh 8',
      sourceHtml: 'HT_English_Grade8_HKI_De_' + number + '.html'
    },
    contentVersion: 'grade8-hki-1', questions: [], sections: [], tracks: [], contexts: []
  };
  for (const {letter, name, title, lead, tasks} of sections) {
    const section = 'part-' + letter;
    bank.sections.push({id: section, title: title || 'Phần ' + letter + ' · ' + name, description: name, icon: icons[letter]});
    for (const [index, task] of tasks.entries()) {
      const [file, lines, warning, clip] = task.audio ?? [];
      const transcriptHtml = paragraphs((lines ?? []).map(([, line]) => line));
      let track;
      if (file) {
        const fragment = clip ? '#t=' + (clip.start ?? 0) + (clip.end == null ? '' : ',' + clip.end) : '';
        track = {
          id: section + '-audio-' + (index + 1), src: 'assets/audio/' + file + fragment,
          title: 'Phần nghe ' + (index + 1), transcriptHtml, wholeFile: Boolean(clip)
        };
        bank.tracks.push(track);
      }
      const warningText = warning || (task.audio && !file ? 'Chưa có bản ghi khớp với bài nghe này.' : '');
      const context = bank.contexts.push('<h3>' + rich(task.title) + '</h3>' +
        paragraphs([warningText, ...(lead ?? []), ...task.example, ...task.passage])) - 1;
      for (const raw of task.questions) {
        const question = readQuestion({...raw, ...review[number]?.[raw.id]}, section, context, track);
        if (!track && transcriptHtml) question.transcriptHtml = transcriptHtml;
        bank.questions.push(question);
      }
    }
  }
  bank.maxXP = bank.questions.filter(question => question.autoGrade).length * 10;
  window.HT_PRACTICE_DATA = bank;

  // The existing final-term grader supports the printed starter plus a student
  // completion. The Grade 8 source also accepts a matching full sentence.
  const {evaluate} = HTPracticeModel;
  const normalize = (value, requireQuestionMark) => {
    const normalized = value.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1')
      .replace(/"\s+/g, '"').trim();
    return requireQuestionMark ? normalized : normalized.replace(/\.$/, '');
  };
  HTPracticeModel.evaluate = (question, value, fields = []) => {
    if (question.autoGrade && question.allowMissingComma) {
      const withoutComma = text => normalize(text.replaceAll(',', ''), false);
      return question.accepted.some(key => withoutComma(key) === withoutComma(value));
    }
    if (question.autoGrade && question.gradingStarter) {
      const requireQuestionMark = question.accepted.some(key => key.endsWith('?'));
      if (question.accepted.some(key => normalize(key, requireQuestionMark) === normalize(value, requireQuestionMark))) return true;
    }
    return evaluate(question, value, fields);
  };
})();
