import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const markers = /\r?\n<!-- ht-student-gate:start -->[\s\S]*?<!-- ht-student-gate:end -->/g;
export const stripStudentGate = source => source.replace(markers, '');
export const hasStudentGate = source => source.includes('<!-- ht-student-gate:start -->');

function allHtml() {
  return execFileSync('git', ['ls-files', '-z', '--', 'grade-*', 'Apps for IELTS'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(file => /\.html$/i.test(file));
}

function gateMarkup(path) {
  const base = '../'.repeat(path.split('/').length - 1) + 'assets/';
  return '\n<!-- ht-student-gate:start -->' +
    '<style id="ht-student-gate-style">html:has(#ht-student-gate-style) body{overflow:hidden!important}' +
    'html:has(#ht-student-gate-style) body>:not(#student-access){visibility:hidden!important;opacity:0!important;pointer-events:none!important}' +
    'body:not(:has(#student-access))::before{content:"Dang kiem tra quyen truy cap...";position:fixed;inset:1rem auto auto 1rem;z-index:2147483647}' +
    '#student-access:not([hidden]){position:fixed;z-index:2147483647;margin:0;top:min(6vh,3rem);left:50%;transform:translateX(-50%);' +
    'max-height:88vh;overflow:auto;width:calc(100% - 2rem)}</style>' +
    `<link rel="stylesheet" href="${base}student-access.css"><script type="module" src="${base}student-worksheet.js"></script>` +
    '<!-- ht-student-gate:end -->';
}

function install(check, contentFixtures) {
  const counts = { protected: 0, added: 0, excluded: [] };
  for (const path of allHtml()) {
    const url = new URL(path.split('/').map(encodeURIComponent).join('/'), import.meta.url.replace(/tools\/[^/]+$/, ''));
    const source = readFileSync(url, 'latin1');
    if (path.includes('/Source/') || /<html\b[^>]*data-exam-mode="teacher"/i.test(source)) {
      counts.excluded.push(path);
      continue;
    }
    counts.protected++;
    if (hasStudentGate(source)) {
      if (contentFixtures) writeFileSync(url, stripStudentGate(source), 'latin1');
      continue;
    }
    if (source.includes('data-student-worksheet')) continue;
    if (check) throw new Error(`Student gate missing on ${path}`);
    const anchor = /<head\b[^>]*>/i.exec(source) ?? /<html\b[^>]*>/i.exec(source);
    if (!anchor) throw new Error(`No HTML boundary found in ${path}`);
    const offset = anchor.index + anchor[0].length;
    const updated = source.slice(0, offset) + gateMarkup(path) + source.slice(offset);
    if (stripStudentGate(updated) !== source) throw new Error(`Worksheet bytes changed in ${path}`);
    writeFileSync(url, updated, 'latin1');
    counts.added++;
  }
  console.log(JSON.stringify(counts));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const contentFixtures = process.argv.includes('--content-fixtures');
  if (contentFixtures && process.env.GITHUB_ACTIONS !== 'true') throw new Error('Content fixtures belong in the isolated CI checkout.');
  install(process.argv.includes('--check') || contentFixtures, contentFixtures);
}
