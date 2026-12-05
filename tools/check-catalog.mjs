import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { validateCatalog, validateManagedCatalog } from '../assets/catalog-data.js';
import { addReleaseLessons } from '../assets/catalog-release.js';
import { hasStudentGate, stripStudentGate } from './install-student-gates.mjs';
const read = file => JSON.parse(readFileSync(file, 'utf8'));
// Keep the original v1 hash: existing Firestore documents and Rules depend on it.
const legacy = read('catalog/library-catalog.json');
await validateCatalog(legacy);
const baseline = read('catalog/current-baseline.json');
const source = execFileSync('git', ['show', `${baseline.commit}:index.html`], {encoding:'utf8'});
const match = source.match(/const DATA = (\[.*?\]);/s);
const original = match ? JSON.parse(match[1]) : JSON.parse(execFileSync('git', ['show', `${baseline.commit}:catalog/current-library-catalog.json`], {encoding:'utf8'})).data;
const payload = read('catalog/current-library-catalog.json');
await validateManagedCatalog(payload);
if (JSON.stringify(payload.data) !== JSON.stringify(addReleaseLessons(original).data)) throw new Error('Current catalog differs from reviewed main.');
if (createHash('sha256').update(JSON.stringify(original)).digest('hex') !== baseline.sha256 || original.flatMap(g => g.units.flatMap(u => u.lessons)).length !== baseline.count) throw new Error('Current baseline hash/count mismatch.');
if (JSON.stringify(addReleaseLessons(legacy.data).data) !== JSON.stringify(payload.data)) throw new Error('Release additions do not reproduce the exact current main catalog.');
const links = payload.data.flatMap(g => g.units.flatMap(u => u.lessons.map(l => l.href)));
if (links.length !== payload.count || new Set(links).size !== payload.count || !links.every(href => existsSync(href))) throw new Error('Duplicate or missing local lesson links.');
// Source exams/audio stay immutable. Shared exercise controllers/styles may evolve.
const grammarDirectories = ['grade-4/Bo_Tro_Ngu_Phap', 'grade-5/Bo_Tro_Ngu_Phap'];
const releasedGrading = '4fb0a8a311781530261366f2d67b8a37ddf4320b';
const studentPilot = 'grade-5/Bo_Tro_Ngu_Phap/unit_01_articles.html';
const grade8Pilot = 'grade-8/De_thi_HKK_1/HT_English_Grade8_HKI_De_01.html';
const releasedGrade8 = 'b2a017fd4d253e436b495f1867ea9b2442e631af';
function changedPaths(commit, paths) {
  const changed = execFileSync('git', ['diff', commit, '--name-only', '-z', '--diff-filter=DMRTUXB', '--', ...paths],
    { encoding: 'utf8' }).split('\0').filter(Boolean);
  return changed.filter(file => {
    if (!/\.html$/i.test(file) || !existsSync(file)) return true;
    const html = readFileSync(file, 'latin1');
    if (!hasStudentGate(html)) return true;
    const released = execFileSync('git', ['show', `${commit}:${file}`], { encoding: 'latin1', maxBuffer: 128 * 1024 * 1024 });
    return stripStudentGate(html).replace(/\r\n/g, '\n') !== released.replace(/\r\n/g, '\n');
  });
}
const protectedChanges = changedPaths(baseline.commit, [
  'grade-*', 'home-button.js', 'assets/submission-identity.js', 'assets/submission-identity.css',
  `:(exclude)${grade8Pilot}`,
  ...grammarDirectories.map(directory => `:(exclude)${directory}`)
]).filter(file => !['dual-mode-engine.js','dual-store.js','model.js','dual-progress.js','dual-mode.css','engine.js','game.css'].map(name=>'grade-8/De_thi_GHK1/shared-practice/'+name).includes(file));
protectedChanges.push(...changedPaths(releasedGrading, [...grammarDirectories, `:(exclude)${studentPilot}`]));

// Strip the pilot wrappers and compare both source worksheets to their released versions.
function withoutStudentGate(file) {
  return readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    .replace(/^ +<link rel="stylesheet" href="\.\.\/\.\.\/assets\/student-access\.css">\n/m, '')
    .replace(/    <section class="student-access" id="student-access"[^\n]*\n[\s\S]*?\n    <\/section>\n/, '')
    .replace('  <div data-student-worksheet tabindex="-1" hidden inert>\n', '')
    .replace(' data-student-worksheet tabindex="-1" hidden inert', '')
    .replace('    <script type="module" src="../../assets/student-articles.js"></script>\n', '')
    .replace('  </div>\n  <script type="module" src="../../assets/student-grade8-exam.js"></script>\n', '');
}
for (const [file, commit] of [[studentPilot, releasedGrading], [grade8Pilot, releasedGrade8]]) {
  const released = execFileSync('git', ['show', `${commit}:${file}`], { encoding: 'utf8' }).replace(/\r\n/g, '\n');
  if (!existsSync(file) || withoutStudentGate(file) !== released) protectedChanges.push(file);
}
if (protectedChanges.length) throw new Error(`Protected current-main files changed: ${protectedChanges.join('\n')}`);
console.log(`PASS: ${payload.count} unique existing paths; reviewed main catalog/order preserved with release additions; legacy v1 supported; exam/audio/grading/personalization files unchanged.`);
