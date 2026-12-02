import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {grade6HkiExamPath, grade6HkiGamePath, grade6HkiSchools} from '../assets/grade6-hki-games.js';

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
const template = read('grade-6/De_thi_GHK_1/1_THCS_Truc_Cuong/practice-dual-mode.html');

function sourceTable([headers, columns]) {
  return '<table><thead><tr>' + headers.map(header => `<th scope="col">${rich(header)}</th>`).join('')
    + '</tr></thead><tbody><tr>' + columns.map(column => `<td>${paragraphs(column)}</td>`).join('') + '</tr></tbody></table>';
}

function makeQuestion(raw, examNumber, section, context, track, sourceDirectory) {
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
    promptHtml: paragraphs(prompt.filter(Boolean)) + images,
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
  if (examNumber === '11' && id === 33) question.acceptBareAnswer = true;
  return question;
}

function makeGame(source, exam, sourceFile) {
  const {number, sections: original} = exam;
  const bank = {
    schemaVersion: 1,
    exam: {
      id: 'grade6-hki-source-' + number,
      grade: 6, school: grade6HkiSchools[number] || 'Đề thi chưa phân loại', number: Number(number),
      title: `Đề số ${Number(number)} · Cuối học kỳ I · Tiếng Anh 6`,
      sourceHtml: basename(sourceFile), sourceSha256: hash(source)
    },
    questions: [], sections: [], contexts: [], tracks: []
  };
  const sourceDirectory = dirname(join(root, sourceFile));
  for (const {letter, name, lead, tasks} of original) {
    const section = 'part-' + letter;
    bank.sections.push({id: section, title: `Phần ${letter} · ${name}`, description: name, icon: icons[letter]});
    for (const [index, task] of tasks.entries()) {
      let track, warning;
      if (task.audio) {
        const [file, lines, note] = task.audio;
        const src = 'assets/audio/' + file;
        assert(existsSync(join(sourceDirectory, src)), 'Missing source audio: ' + src);
        track = {
          id: `${section}-audio-${index + 1}`, src, title: `Phần nghe ${index + 1}`,
          transcriptHtml: paragraphs(lines.map(([, text]) => text))
        };
        warning = note;
        bank.tracks.push(track);
      }
      const details = paragraphs([...lead, ...task.example])
        + (task.table ? sourceTable(task.table) : '') + paragraphs(task.passage);
      const context = details || warning ? bank.contexts.push(`<h3>${escape(task.title)}</h3>`
        + (warning ? paragraph(warning) : '') + details) - 1 : undefined;
      for (const raw of task.questions) {
        const question = makeQuestion(raw, number, section, context, track, sourceDirectory);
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

function makeLauncher(bank) {
  // The original shared engine uses the same layout and one full-exam mode as GHK1.
  const script = 'window.HT_PRACTICE_DATA = ' + JSON.stringify(bank).replace(/</g, '\\u003c') + ';';
  return template.replaceAll('../../../', '../../')
    .replace('THCS Trực Cường', escape(bank.exam.school))
    .replace('1%20THCS%20Truc%20Cuong.html', bank.exam.sourceHtml)
    .replace('dual-mode-engine.js?v=20261026-grade6', 'dual-mode-engine.js?v=20261202-grade6-hki')
    .replace('<script defer src="practice-dual-data.js"></script>', '<script>' + script + '</script>')
    .replace('  <script defer src="../../grade-8/De_thi_GHK1/shared-practice/dual-progress.js"></script>',
      '  <script defer src="assets/game-grading.js"></script>\n$&')
    .replace(/<fieldset class="mode-options">.*?<\/fieldset>\r?\n?/u, '')
    .replace('max="42"', `max="${bank.questions.length}"`)
    .replace('id="result-total">42', `id="result-total">${bank.questions.length}`);
}

const verify = process.argv.includes('--verify');
const sources = readdirSync(dirname(join(root, grade6HkiExamPath('01'))))
  .filter(file => /^HT_English_Grade6_HKI_De_\d{2}\.html$/.test(file));
assert.deepEqual(sources.slice().sort(), Object.keys(grade6HkiSchools).map(n => basename(grade6HkiExamPath(n))).sort());
for (const number of Object.keys(grade6HkiSchools).sort()) {
  const sourceFile = grade6HkiExamPath(number);
  const source = read(sourceFile);
  const raw = JSON.parse(source.match(/const EXAM = (\{.*?\});<\/script>/s)?.[1]);
  assert.equal(raw.number, number);
  const bank = makeGame(source, raw, sourceFile);
  const gameFile = grade6HkiGamePath(number);
  const launcher = makeLauncher(bank);
  if (verify) assert.equal(read(gameFile), launcher, gameFile + ' differs from its source.');
  else writeFileSync(join(root, gameFile), launcher);
  console.log('Đề', number, bank.questions.length, 'câu,', bank.tracks.length, 'tệp nghe,', bank.maxXP, 'XP tối đa');
}
