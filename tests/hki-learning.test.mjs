import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import path from 'node:path';
import {Script,createContext} from 'node:vm';
import {test} from 'node:test';

const shared='grade-8/De_thi_GHK1/shared-practice';
const roots=['grade-6/De_thi_cuoi_HK_1','grade-7/De_thi_HHK_1','grade-8/De_thi_HKK_1'];
const tracked=new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0'));
const read=file=>readFileSync(file,'utf8');
const links=html=>[...html.matchAll(/\b(?:src|href)="([^"]+)"/gu)].map(match=>match[1]);
const parse=options=>JSON.parse(JSON.stringify(options));
const gamesById={};
const stats={games:0,questions:0,audio:0};
function validPath(root,link) {
  if(/^(?:[#]|https?:|data:)/iu.test(link))return;
  const target=path.posix.normalize(root+'/'+decodeURIComponent(link.split(/[?#]/u)[0]));
  assert(tracked.has(target)||existsSync(target),'Tài nguyên không tồn tại: '+target);
}
function collect(root, file, grade) {
  const html=read(root+'/'+file);
  assert.match(html,/<\/html>\s*$/u);
  const scripts=[...html.matchAll(/<script(?: defer)?(?: src="([^"]+)")?>([\s\S]*?)<\/script>/gu)];
  const runtime=createContext({});
  runtime.window=runtime;
  const checkLinks=[...links(html)];
  assert(checkLinks.some(link=>link.includes('hki-notes-'+grade+'.js')));
  assert(checkLinks.some(link=>link.includes('hki-learning.js')));
  for(const link of checkLinks)validPath(root,link);
  for(const [,href,inline] of scripts){
    const remote=href?.split('?')[0];
    const filename=remote?path.posix.normalize(root+'/'+remote):file;
    const script=remote?read(filename):inline;
    const compiled=new Script(script,{filename});
    if(!filename.endsWith('dual-mode-engine.js'))compiled.runInContext(runtime);
  }
  const bank=runtime.HT_PRACTICE_DATA;
  assert(bank.questions.every(q=>q.explainHtml.trim()),file);
  const notes=runtime.HT_HKI_NOTES.exams[bank.exam.id];
  assert(notes,file);
  const original=read(root+'/'+bank.exam.sourceHtml);
  const raw=grade===8?parse(new Script('EXAM').runInContext(runtime)):
    JSON.parse(original.match(/<script>\s*const EXAM = (\{.*?\});/su)[1]);
  const rows=raw.sections.flatMap(section=>section.tasks.flatMap(task=>task.questions));
  assert.deepEqual(parse(bank.questions.map(({id})=>id)),rows.map(q=>String(q.id)),file);
  assert(Object.keys(notes).every(id=>rows.some(q=>String(q.id)===id)),file);
  for(const [index,q] of bank.questions.entries()) {
    const originalQuestion=rows[index];
    const choice=q.kind==='choice';
    if(choice){
      const sourceValues=originalQuestion.keys.map(key=>originalQuestion.type==='tf'?
        originalQuestion.labels['ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(key)]:key);
      assert.deepEqual(parse(q.accepted),sourceValues,file+' #'+q.id);
    } else if(originalQuestion.type==='gap'||originalQuestion.type==='rewrite'||grade===8) {
      assert.deepEqual(parse(q.accepted),parse(originalQuestion.keys),file+' #'+q.id);
    }
    for(const link of links(q.promptHtml))validPath(root,link);
    const note=notes[q.id];
    if(note){
      if(note.topic)assert(runtime.HT_HKI_NOTES.topics[note.topic]);
      if(note.evidenceTranslation)assert(note.evidence);
      if(note.keywords)assert(note.keywords.every(({term,meaning})=>term.trim()&&meaning.trim()));
    }
  }
  for(const track of bank.tracks)validPath(root,track.src);
  assert(runtime.HTPracticeModel.validate(bank));
  stats.games++;
  stats.questions+=bank.questions.length;
  stats.audio+=bank.tracks.length;
  gamesById[bank.exam.id]={runtime,bank};
}
test('all HKI launchers retain their original IDs, answer keys, audio and assets',()=>{
  for(const [index,root] of roots.entries())for(const file of readdirSync(root)){
    if(file.endsWith('-practice-dual-mode.html'))collect(root,file,index+6);
  }
  assert.equal(stats.games,31);
  assert.equal(stats.questions,1218);
  console.log(stats);
});

test('reviewed corrections grade new attempts while old progress and XP reopen',()=>{
  for(const [id,qid,oldValue,newValue,outcome] of [
    ['grade6-hki-source-03','5','C','B','correct'],
    ['grade6-hki-source-02','35','No.','No.','pending'],
    ['grade6-hki-source-03','35','No.','No.','pending'],
    ['grade7-hki-source-09','14','B','B','pending'],
    ['grade7-hki-source-09','36','We avoid eating sweetened food and soft drink.','We avoid eating sweetened food and drinking soft drinks.','correct']
  ]){
    const {runtime,bank:original}=gamesById[id], progress=runtime.HTDualProgress;
    const bank=structuredClone(parse(original));
    const student=progress.identity('Test Hoc Sinh','');
    const choose=(state,value)=>{
      progress.update(bank,state,qid,{...progress.draft(bank,state,qid),value});
      assert(progress.check(bank,state,qid));
    };
    const old=progress.create(bank,student);
    choose(old,oldValue);
    assert.equal(old.answers[qid].first.result,'correct');
    runtime.document={createElement:()=>({set textContent(value){this.innerHTML=value;}})};
    runtime.HTHkiLearning.prepare(bank);
    const fresh=progress.create(bank,student);
    choose(fresh,newValue);
    assert.equal(fresh.answers[qid].first.result,outcome);
    const restored=progress.restore(bank,student,parse(old));
    assert.equal(progress.summary(bank,restored).xp,10);
    assert.equal(restored.answers[qid].first.result,'correct');
  }
});
