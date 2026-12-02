import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
const hash = text => createHash('sha256').update(text).digest('hex');
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const rich = value => escape(String(value).replace(/&(amp|lt|gt);/g, (_, entity) => ({
  amp: '&', lt: '<', gt: '>'
}[entity]))).replace(/&lt;(\/?[ubi])&gt;/g, '<$1>').replace(/\r?\n/g, '<br>');
const paragraph = value => `<p>${rich(value)}</p>`;
const paragraphs = values => values.map(paragraph).join('');
const gameKinds = {choice: 'choice', tf: 'choice', order: 'rearrange', 'order-dialog': 'rearrange', gap: 'text', rewrite: 'text'};
const icons = {A: '🎧', B: '⚡', C: '📖', D: '🧩'};

function sourceTable([headers, columns]) {
  return '<table><thead><tr>' + headers.map(header => `<th scope="col">${rich(header)}</th>`).join('')
    + '</tr></thead><tbody><tr>' + columns.map(column => `<td>${paragraphs(column)}</td>`).join('') + '</tr></tbody></table>';
}

function makeQuestion(raw, grade, examNumber, section, context, track, sourceDirectory) {
  const {id, label, type, pending, issue, note, quote} = raw;
  let kind = gameKinds[type];
  assert(kind, 'Unknown question type: ' + type);
  if (raw.fields > 1) kind = 'multi-text';
  const isChoice = kind === 'choice';
  const options = isChoice ? raw.options.map((html, index) => ({
    value: type === 'tf' ? raw.labels[index] : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[index],
    html: rich(html)
  })) : [];
  const choiceIndex = key => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(key);
  const accepted = isChoice ? raw.keys.map(key => options[choiceIndex(key)]?.value)
    : type === 'order-dialog' ? [raw.targetOrder.join(' ')]
      : type === 'order' ? [raw.targetOrder] : raw.keys;
  assert(accepted.every(answer => typeof answer === 'string' && answer.trim()));
  const official = pending && raw.official;
  const officialOption = official && raw.labels?.indexOf(official);
  const answerLabel = official
    ? (officialOption >= 0 ? official + '. ' + raw.options[officialOption] : official)
    : isChoice ? accepted.map(key => {
      const index = options.findIndex(option => option.value === key);
      return raw.labels[index] + '. ' + raw.options[index];
    }).join(' / ')
      : type === 'order-dialog' ? raw.targetOrder.join(' → ') : accepted.join(' / ');
  const prompt = [raw.subheading, raw.prompt || raw.readingContext || (label ? `Question ${label}` : '')];
  if (raw.starter) prompt.push(raw.starter + ' ______' + (raw.givenPunctuation ?? ''));
  const images = (raw.images ?? []).map(file => {
    const src = `assets/images/de-${examNumber}/${file}`;
    assert(existsSync(join(sourceDirectory, src)), 'Missing source image: ' + src);
    return `<p><img src="${escape(src)}" alt="${escape(raw.imageAlt || `Hình minh họa của câu ${label}`)}" style="max-width:100%;height:auto"></p>`;
  }).join('');
  const question = {
    id: String(id), number: id, sourceNumber: label, sourceType: type, section, kind,
    promptHtml: paragraphs(prompt.filter(Boolean)) + paragraphs(raw.notice ?? []) + images,
    options, accepted, autoGrade: !pending, answerLabel: rich(answerLabel),
    explainHtml: paragraphs([note, quote && `Dẫn chứng: ${quote}`].filter(Boolean)),
    teacherFlags: pending ? [issue || 'Câu này được đánh dấu chờ xác minh trong đề gốc.'] : [],
    ...(context === undefined ? {} : {context}), ...(track ? {track: track.id} : {})
  };
  if (kind === 'rearrange') question.tokens = raw.chips;
  if (kind === 'multi-text') {
    question.inputCount = raw.fields;
    question.acceptedTuples = raw.keys.map(key => key.split(' | '));
  }
  if (raw.gradingStarter) question.gradingStarter = raw.gradingStarter;
  if (grade === 6 && examNumber === '11' && id === 33) question.acceptBareAnswer = true;
  return question;
}

function makeGame(source, exam, {source: sourceFile, school}, grade) {
  const {number, sections: original} = exam;
  const displayNumber = grade === 7 ? 1 : Number(number);
  const bank = {
    schemaVersion: 1,
    exam: {
      id: `grade${grade}-hki-source-${number}`,
      grade, school: school || 'Đề thi chưa phân loại', number: displayNumber,
      title: `Đề số ${displayNumber} · Cuối học kỳ I · Tiếng Anh ${grade}`,
      sourceHtml: basename(sourceFile), sourceSha256: hash(source)
    },
    questions: [], sections: [], contexts: [], tracks: []
  };
  const sourceDirectory = dirname(join(root, sourceFile));
  for (const {letter, name, lead, tasks} of original) {
    const section = 'part-' + letter;
    bank.sections.push({id: section, title: `Phần ${letter} · ${name}`, description: name, icon: icons[letter]});
    let sharedAudio;
    for (const [index, task] of tasks.entries()) {
      let track, warning;
      if (task.audio) {
        const [file, lines, note] = task.audio;
        const src = 'assets/audio/' + file;
        assert(existsSync(join(sourceDirectory, src)), 'Missing source audio: ' + src);
        const split = task.audioCues && lines.findIndex(([, text]) => /^Task 2$/iu.test(text));
        track = {
          id: `${section}-audio-${index + 1}`, src, title: task.audioTitle || `Phần nghe ${index + 1}`,
          transcriptHtml: paragraphs((split > 0 ? lines.slice(0, split) : lines).map(([, text]) => text))
        };
        if (task.audioCues) {
          const seconds = task.audioCues[1]?.[1];
          assert(split > 0 && Number.isFinite(seconds) && seconds > 0, 'Missing shared audio cue or transcript marker: ' + src);
          track.wholeFile = true;
          sharedAudio = {src, seconds, transcript: lines.slice(split + 1)};
        }
        warning = note;
        bank.tracks.push(track);
      }
      if (task.audioReference) {
        assert(sharedAudio, 'Referenced audio is missing from ' + sourceFile);
        const {src, seconds, transcript} = sharedAudio;
        track = {
          id: `${section}-audio-${index + 1}`, src: `${src}#t=${seconds}`, title: `Phần nghe ${index + 1}`,
          transcriptHtml: paragraphs(transcript.map(([, text]) => text)), wholeFile: true
        };
        const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
        warning = `Dùng chung tệp nghe với Phần 1. Trình phát mở ở mốc ${time} của đề gốc.`;
        bank.tracks.push(track);
      }
      const details = paragraphs([...lead, ...task.example])
        + (task.table ? sourceTable(task.table) : '')
        + paragraphs(task.reference ?? []) + paragraphs(task.passage)
        + (task.after ? paragraph(task.after) : '');
      const context = details || warning ? bank.contexts.push(`<h3>${escape(task.title)}</h3>`
        + (warning ? paragraph(warning) : '') + details) - 1 : undefined;
      for (const raw of task.questions) {
        const question = makeQuestion(raw, grade, number, section, context, track, sourceDirectory);
        if (context === undefined) question.promptHtml = paragraph(task.title) + question.promptHtml;
        bank.questions.push(question);
      }
    }
  }
  const {questions, sections, contexts, tracks} = bank;
  bank.contentVersion = hash(JSON.stringify({questions, sections, contexts, tracks}));
  bank.maxXP = questions.filter(question => question.autoGrade).length * 10;
  return bank;
}

function makeLauncher(bank, template, templateSourceLink) {
  // The original shared engine uses the same layout and one full-exam mode as GHK1.
  const script = 'window.HT_PRACTICE_DATA = ' + JSON.stringify(bank).replace(/</g, '\\u003c') + ';';
  return template.replaceAll('../../../', '../../')
    .replace('THCS Trực Cường', escape(bank.exam.school))
    .replace(templateSourceLink, encodeURIComponent(bank.exam.sourceHtml))
    .replace(/dual-mode-engine\.js\?v=20261026-grade[67]/u, `dual-mode-engine.js?v=20261202-grade${bank.exam.grade}-hki`)
    .replace('<script defer src="practice-dual-data.js"></script>', () => '<script>' + script + '</script>')
    .replace('  <script defer src="../../grade-8/De_thi_GHK1/shared-practice/dual-progress.js"></script>',
      '  <script defer src="assets/game-grading.js"></script>\n$&')
    .replace(/<fieldset class="mode-options">.*?<\/fieldset>\r?\n?/u, '')
    .replace(/(id="journey-progress"[^>]*? max=")\d+/u, (_, lead) => lead + bank.questions.length)
    .replace(/id="result-total">\d+/u, `id="result-total">${bank.questions.length}`);
}

export function buildFinalTermGames({grade, entries, templatePath, templateSourceLink, sourcePattern, verify}) {
  const template = read(templatePath);
  const sources = readdirSync(dirname(join(root, entries[0].source))).filter(file => sourcePattern.test(file));
  assert.deepEqual(sources.sort(), entries.map(entry => basename(entry.source)).sort());
  for (const entry of entries) {
    const source = read(entry.source);
    const raw = JSON.parse(source.match(/const EXAM = (\{.*?\});<\/script>/s)?.[1]);
    if (grade === 6) assert.equal(raw.number, entry.number);
    if (grade === 7) assert.equal(raw.school, entry.school);
    const bank = makeGame(source, raw, entry, grade);
    const launcher = makeLauncher(bank, template, templateSourceLink);
    if (verify) assert.equal(read(entry.game), launcher, entry.game + ' differs from its source.');
    else writeFileSync(join(root, entry.game), launcher);
    console.log(entry.school || 'Đề ' + raw.number, bank.questions.length, 'câu,', bank.tracks.length, 'phần nghe,', bank.maxXP, 'XP tối đa');
  }
}
