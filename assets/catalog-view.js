import { grade8HkiExamPairs } from './grade8-hki-games.js';
import { visibleCatalog } from './catalog-data.js';
import { renderSchoolFolders, numberSchoolLessons } from './school-folders.js?v=grade6-hki-print';
import { GRADE6_HKI_UNIT, grade6HkiExamPath, grade6HkiGamePath, grade6HkiNumber, grade6HkiSchools } from './grade6-hki-games.js';
import { grade7HkiExams, grade7HkiExamPairs, grade7HkiSchoolNames } from './grade7-hki-games.js';
const tabs=document.getElementById('tabs'), content=document.getElementById('content'), search=document.getElementById('search'), empty=document.getElementById('empty'), stats=document.getElementById('stats');
let current=0;
let DATA = [];
const numberedSchools = new Map();
const printLinksByGrade = {
  'Grade 6': new Map(Object.keys(grade6HkiSchools).map(number => [grade6HkiExamPath(number), `grade-6/De_thi_cuoi_HK_1/In-de.html?de=${number}`])),
  'Grade 7': new Map(grade7HkiExams.map(({ source }) => [source, source + '?mode=teacher']))
};
// Verified from the original HTML h2 and school metadata, not inferred from a filename.
const verifiedSchoolNames = {
  'grade-7/De_thi_GHK_1/13_Dao_Su_Tich/13 Dao Su Tich.html': 'THCS Đào Sư Tích',
  ...grade7HkiSchoolNames
};
const isGrade6HkiUnit = unit => unit.name === GRADE6_HKI_UNIT
  || (unit.lessons.length > 0 && unit.lessons.every(lesson => grade6HkiNumber(lesson.href)));

function escape(value) { return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function updateStats() { const total=DATA.reduce((n,g)=>n+g.units.reduce((m,u)=>m+u.lessons.length,0),0); stats.textContent=`${total} bài học`; }
function toggle(el){ el.classList.toggle('open'); }
function unitNumber(u){ const m=u.name.match(/Unit\s+(\d+)/i); return m?Number(m[1]):999; }
function compareLessonUnits(a,b){ return unitNumber({name:a.title})-unitNumber({name:b.title}); }
export function render(q=''){
 tabs.innerHTML=''; content.innerHTML=''; let found=false;
 DATA.forEach((g,gi)=>{
   const b=document.createElement('button'); b.className='tab'+(gi===current?' active':''); b.textContent=g.grade;
   b.onclick=()=>{current=gi;render(search.value)}; tabs.appendChild(b);
   const sec=document.createElement('section'); sec.className='grade-section'+(gi===current?' active':'');
   if(gi!==current){ content.appendChild(sec); return; }
   // Grade 6: group resources into top-level folders while preserving their original lessons.
   if (g.grade === 'Grade 6') {
     const groups = [
       {name:'Semester 1', units:g.units.filter(u=>u.name.startsWith('Semester 1 · '))},
       {name:'HTBT Grammar', units:g.units.filter(u=>u.name.startsWith('HTBT · '))},
       {name:'Đề thi GHK 1', units:g.units.filter(u=>u.type==='exam-folder' && !isGrade6HkiUnit(u))},
       {name:GRADE6_HKI_UNIT, units:g.units.filter(isGrade6HkiUnit), schoolFolders:true},
       {name:'Viết lại câu', units:g.units.filter(u=>u.name==='Viết lại câu')}
     ];
     for (const group of groups) {
       if (group.schoolFolders) {
         for (const unit of group.units) {
           const folder = examSchoolFolder(g, unit, q);
           if (folder) { found = true; sec.append(folder); }
         }
         continue;
       }
       const matched = group.units.map(u => {
         if (u.type === 'exam-folder') {
           const examFolder = examSchoolFolder(g, u, q, group.name);
           return {u, examFolder, count: examFolder?.querySelectorAll('a.lesson').length ?? 0};
         }
         const lessons = u.lessons.filter(l => !q || `${g.grade} ${group.name} ${u.name} ${l.title}`.toLowerCase().includes(q.toLowerCase()));
         return {u, lessons, count: lessons.length};
       }).filter(unit => unit.count);
       if(!matched.length) continue;
       found=true;
       const folder=document.createElement('div'); folder.className='folder'+(q?' open':'');
       const count=matched.reduce((n,x)=>n+x.count,0);
       folder.innerHTML=`<div class="folder-head"><div class="folder-title"><span class="folder-icon">📁</span><h3>${escape(group.name)}</h3></div><div><span class="badge">${count} bài</span> <span class="chev">›</span></div></div><div class="folder-body"></div>`;
       folder.querySelector('.folder-head').onclick=()=>toggle(folder);
       const body=folder.querySelector('.folder-body');
       for(const {u,lessons,examFolder} of matched){
         if (examFolder) { body.append(examFolder); continue; }
         const num=(u.name.match(/Unit\\s+(\\d+)/i)||[])[1];
         if(!num){const grid=document.createElement('div');grid.className='grammar-list';for(const l of lessons){const a=document.createElement('a');a.className='lesson';a.href=l.href;const strong=document.createElement('strong');strong.textContent=l.title;a.append(strong);grid.append(a);}body.append(grid);continue;}
         const box=document.createElement('div');box.className='unit nested-unit'+(q?' open':'');
         box.innerHTML=`<div class="unit-head"><h3>Unit ${num}</h3><div><span class="badge">${lessons.length} bài</span> <span class="chev">›</span></div></div>`;
         box.querySelector('.unit-head').onclick=()=>toggle(box);
         const grid=document.createElement('div');grid.className='lessons';
         for(const l of lessons){const a=document.createElement('a');a.className='lesson';a.href=l.href;const strong=document.createElement('strong');strong.textContent=l.title;a.append(strong);grid.append(a);}
         box.append(grid);body.append(box);
       }
       sec.append(folder);
     }
     content.appendChild(sec);return;
   }
   const needle=q.toLowerCase();

   const grouped = (g.grade === 'Grade 4' || g.grade === 'Grade 5')
     ? g.units.every(u => u.name === 'Bổ trợ ngữ pháp')
     : g.units.every(u => u.type === 'exam-folder' || / · Unit \d+/i.test(u.name));
   if (!grouped) {
     for (const u of g.units) {
       if (u.type === 'exam-folder') {
         const schoolFolder = examSchoolFolder(g, u, q);
         if (schoolFolder) {found = true; sec.append(schoolFolder);}
         continue;
       }
       const lessons = u.lessons.filter(l => !q || `${g.grade} ${u.name} ${l.title}`.toLowerCase().includes(needle));
       if (!lessons.length) continue;
       if ((g.grade === 'Grade 4' || g.grade === 'Grade 5') && u.name === 'Bổ trợ ngữ pháp') lessons.sort(compareLessonUnits);
       found = true;
       const folder = document.createElement('div'); folder.className = 'folder' + (q ? ' open' : '');
       folder.innerHTML = `<div class="folder-head"><div class="folder-title"><span class="folder-icon">📁</span><h3>${escape(u.name)}</h3></div><div><span class="badge">${lessons.length} bài</span> <span class="chev">›</span></div></div><div class="folder-body"><div class="grammar-list"></div></div>`;
       folder.querySelector('.folder-head').onclick = () => toggle(folder);
       for (const l of lessons) {
         const a = document.createElement('a'); a.className = 'lesson'; a.href = l.href;
         const strong = document.createElement('strong'); strong.textContent = l.title; a.append(strong);
         if (/^https:\/\//i.test(l.href)) a.rel = 'noopener noreferrer';
         folder.querySelector('.grammar-list').append(a);
       }
       sec.append(folder);
     }
   } else if(g.grade==='Grade 4' || g.grade==='Grade 5'){
     const all=g.units.flatMap(u=>u.lessons).filter(l=>!q || (g.grade+' Bổ trợ ngữ pháp '+l.title).toLowerCase().includes(needle));
     if(all.length){
       found=true;
       all.sort(compareLessonUnits);
       const folder=document.createElement('div'); folder.className='folder'+(q?' open':'');
       folder.innerHTML=`<div class="folder-head"><div class="folder-title"><span class="folder-icon">📁</span><h3>Bổ trợ ngữ pháp</h3></div><div><span class="badge">${all.length} bài</span> <span class="chev">›</span></div></div><div class="folder-body"><div class="grammar-list"></div></div>`;
       folder.querySelector('.folder-head').onclick=()=>toggle(folder);
       const list=folder.querySelector('.grammar-list');
       all.forEach(l=>{ const a=document.createElement('a'); a.className='lesson'; a.href=l.href; a.innerHTML=`<strong>${escape(l.title)}</strong>`; list.appendChild(a); });
       sec.appendChild(folder);
     }
   } else {
     const categories=[...new Set(g.units.filter(u=>u.type!=='exam-folder').map(u=>u.name.split(' · ')[0]))];
     categories.forEach(category=>{
       const matchingUnits=g.units.filter(u=>u.name.startsWith(category+' · ')).map(u=>({u,lessons:u.lessons.filter((l,li)=>!q || (g.grade+' '+category+' '+u.name+' '+l.title+' '+(li+1)).toLowerCase().includes(needle))})).filter(x=>x.lessons.length);
       if(!matchingUnits.length) return;
       found=true;
       matchingUnits.sort((a,b)=>unitNumber(a.u)-unitNumber(b.u));
       const folder=document.createElement('div'); folder.className='folder'+(q?' open':'');
       folder.innerHTML=`<div class="folder-head"><div class="folder-title"><span class="folder-icon">📁</span><h3>${escape(category)}</h3></div><div><span class="badge">${matchingUnits.length} Unit</span> <span class="chev">›</span></div></div><div class="folder-body"></div>`;
       folder.querySelector('.folder-head').onclick=()=>toggle(folder);
       const body=folder.querySelector('.folder-body');
       matchingUnits.forEach(({u,lessons})=>{
         const num=(u.name.match(/Unit\s+(\d+)/i)||[])[1]||'';
         const box=document.createElement('div'); box.className='unit nested-unit'+(q?' open':'');
         box.innerHTML=`<div class="unit-head"><h3>Unit ${num}</h3><div><span class="badge">${lessons.length} bài</span> <span class="chev">›</span></div></div>`;
         box.querySelector('.unit-head').onclick=()=>toggle(box);
         const grid=document.createElement('div'); grid.className='lessons';
         lessons.forEach(l=>{ const originalIndex=u.lessons.indexOf(l); const a=document.createElement('a'); a.className='lesson'; a.href=l.href; a.innerHTML=`<strong>${originalIndex+1}. ${escape(l.title)}</strong>`; grid.appendChild(a); });
         box.appendChild(grid); body.appendChild(box);
       });
       sec.appendChild(folder);
     });
     g.units.filter(u=>u.type==='exam-folder').forEach(examFolder=>{
       const folder=examSchoolFolder(g,examFolder,q);
       if(folder){ found=true; sec.append(folder); }
     });
   }
   content.appendChild(sec);
 });
 empty.style.display=found?'none':'block';
}
function examSchoolFolder(grade, unit, query, groupName = '') {
  const groups = numberedSchools.get(unit.lessons[0]?.href);
  const context = groupName ? `${grade.grade} ${groupName} ${unit.name}` : `${grade.grade} ${unit.name}`;
  const schools = renderSchoolFolders(unit.lessons, query, context, groups, printLinksByGrade[grade.grade]);
  if (!schools.count) return null;
  const folder = document.createElement('details'); folder.className = 'folder exam-school-folder'; folder.open = !!query;
  const head = document.createElement('summary'); head.className = 'folder-head';
  const classified = schools.count-schools.unclassifiedCount;
  const countLabel = [classified && `${classified} trường`, schools.unclassifiedCount && `${schools.unclassifiedCount} nhóm chưa phân loại`].filter(Boolean).join(' · ');
  head.innerHTML = `<div class="folder-title"><span class="folder-icon" aria-hidden="true">📁</span><h3>${escape(unit.name)}</h3></div><span class="badge">${countLabel}</span>`;
  const body = document.createElement('div'); body.className = 'folder-body school-list'; body.append(schools.fragment);
  folder.append(head, body); return folder;
}
search.addEventListener('input',()=>render(search.value.trim()));
export function setCatalog(data, schemaVersion = 1) {
  const selected = DATA[current]?.grade, query = search.value;
  numberedSchools.clear();
  for (const grade of data) for (const unit of grade.units) {
    if (grade.grade === 'Grade 6' && isGrade6HkiUnit(unit)) {
      const schoolNames = {}, examNumbers = {}, pairedExams = {};
      for (const {href} of unit.lessons) {
        const number = grade6HkiNumber(href);
        if (!number) continue;
        examNumbers[href] = Number(number);
        if (href === grade6HkiGamePath(number)) pairedExams[href] = grade6HkiExamPath(number);
        if (grade6HkiSchools[number]) schoolNames[href] = grade6HkiSchools[number];
      }
      const schools = numberSchoolLessons(unit.lessons, {schoolNames, examNumbers, pairedExams, unclassified: true});
      for (const {href} of unit.lessons) numberedSchools.set(href, schools);
      continue;
    }
    if (unit.type !== 'exam-folder' || !unit.lessons.some(l => /^grade-[678]\//u.test(l.href))) continue;
    const grade67 = unit.lessons.some(l => /^grade-[67]\//u.test(l.href));
    const schools = numberSchoolLessons(unit.lessons, grade67 ? {
      schoolNames: verifiedSchoolNames, pairedExams: grade7HkiExamPairs, unclassified: true
    } : {pairedExams: grade8HkiExamPairs});
    for (const lesson of unit.lessons) numberedSchools.set(lesson.href, schools);
  }
  DATA = visibleCatalog(data);
  const gradeOrder = ['Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Apps for IELTS'];
  DATA.sort((a, b) => {
    const x = gradeOrder.indexOf(a.grade), y = gradeOrder.indexOf(b.grade);
    return (x < 0 ? gradeOrder.length : x) - (y < 0 ? gradeOrder.length : y);
  });
  current = Math.max(0, DATA.findIndex(g => g.grade === selected));
  search.value = selected ? query : ''; updateStats(); render(search.value.trim());
}
export function clearCatalog() { DATA = []; numberedSchools.clear(); content.replaceChildren(); tabs.replaceChildren(); stats.textContent = ''; search.value = ''; empty.style.display = 'none'; }
