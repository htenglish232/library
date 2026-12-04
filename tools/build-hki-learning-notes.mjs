import assert from 'node:assert/strict';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {bilingual} from './hki-learning-bilingual.mjs';
import {translatedExcerpts} from './hki-learning-excerpts.mjs';
import {topics,vocabulary,ipa} from './hki-learning-knowledge.mjs';

const shared='grade-8/De_thi_GHK1/shared-practice';
const roots=['grade-6/De_thi_cuoi_HK_1','grade-7/De_thi_HHK_1','grade-8/De_thi_HKK_1'];
const sample='HT_English_Grade8_HKI_De_01-practice-dual-mode.html';
const stats={games:{},questions:0,enhanced:0,translated:0,newTranslations:0,keywords:0,evidence:0,evidenceTranslations:0,pending:0,topics:0,pronunciation:0};
const translations=new Map();
const evidenceTranslations=new Map(Object.entries(translatedExcerpts).map(([quote,vi])=>[quote.toLowerCase(),vi]));
// Corrections apply to game feedback only. Original HTML and source keys are untouched.
const tanKy = {pending:true,reason:'Bài đọc xác nhận Hội quán Quảng Đông giữ nhiều hiện vật quý. Đoạn nói về nhà Tấn Ký không cho biết nhà này có giữ hiện vật quý hay không.'};
const corrections={
  'grade6-hki-source-02': {35:tanKy},
  'grade6-hki-source-03': {
    5:{option:'B',reason:'Transcript nói Mai thân thiện và hay nói. Talkative khớp với lời thoại. Unfriendly (đáp án nguồn C) trái nghĩa với friendly.'},
    35:tanKy
  },
  'grade7-hki-source-09': {
    14:{pending:true,reason:'Đề in “should … fast food and drink soft drinks”. Avoid tạo được ý tránh thức ăn nhanh, nhưng vế sau lại khuyên uống nước ngọt. Không có căn cứ chắc chắn để xác định toàn bộ lời khuyên dự định.'},
    36:{
      accepted:['We avoid eating sweetened food and drinking soft drinks.','We avoid sweetened food and soft drinks.','We avoid eating sweetened food and drinking soft drink.'],
      reason:'Câu mẫu gốc dùng eating cho cả food và soft drink. Có thể song song hai cụm eating … and drinking …, hoặc dùng một động từ avoid trước hai cụm danh từ.'
    }
  }
};
const fixedSentences={
  'grade6-hki-source-01':{16:'My father is working at the moment.'},
  'grade6-hki-source-04':{16:'The books are on the table.'},
  'grade6-hki-source-09':{16:'There is so much snow on the road.'},
  'grade6-hki-source-10':{16:'This street is longer than that one.'},
  'grade6-hki-source-12':{20:'How much sugar do you need for your tea, Mum?'},
  'grade7-hki-source-01':{18:'At Christmas, we receive a lot of presents from our parents and relatives.'},
  'grade7-hki-source-05':{19:'He prefers listening to music to reading magazines.'},
  'grade7-hki-source-10':{19:'Although this motorbike is more expensive than that one, many people prefer to buy it.'},
  'grade7-hki-source-11':{19:'There are some children playing football in the park at the moment.'},
  'grade7-hki-source-12':{18:'Last month, Nam participated in raising funds for street children.'},
  'grade8-hki-source-01':{21:'Are you interested in doing puzzles in your leisure time?',22:'If you want to get better marks, you must work harder.'},
  'grade8-hki-source-05':{21:'It is unlawful for people to drive on the right side of the road in India.',22:'My dad thinks Italian food is better than our food.'},
  'grade8-hki-source-06':{21:'Why do you choose life in the countryside? Because it is peaceful.',22:'Mi is interested in chatting with her friends.'},
  'grade8-hki-source-12':{21:'My father drives more carefully than my brother.',22:'I like reading books, listening to music, and drawing in my free time.'}
};
const entries=[];
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const vw='[\\p{L}\\p{N}]';
const plain=value=>String(value??'').replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39);/g,(_,k)=>({
  amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"
})[k]).replace(/\s+/gu,' ').trim();
const literal=value=>value.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
const termPattern=term=>new RegExp('(?<!'+vw+')'+literal(term)+'(?!'+vw+')','iu');
const wordPatterns=Object.entries(vocabulary).map(([term,meaning])=>({term,meaning,pattern:termPattern(term)}));
const keyText=text=>plain(text).replace(/^[\d.]+\s*/u,'').replace(/(?:_{2,}|…+)/gu,'___').toLowerCase();
const evidenceKey=value=>plain(value).toLowerCase();
const knownTopics=Object.fromEntries(Object.entries(topics).map(([id,[,name,formula,usage,example]])=>[id,{name,formula,usage,example}]));
const signs={
  'usually':'thường, gợi một thói quen','often':'thường xuyên','rarely':'hiếm khi','seldom':'hiếm khi',
  'always':'luôn luôn','every day':'mỗi ngày, chỉ việc lặp lại','every morning':'mỗi sáng',
  'once a week':'mỗi tuần một lần','at the moment':'ngay lúc này','yesterday':'hôm qua, chỉ thời gian đã qua',
  'last week':'tuần trước','last month':'tháng trước','tomorrow':'ngày mai','next week':'tuần tới',
  'at the age of':'vào năm … tuổi','how old':'hỏi tuổi','how long':'hỏi khoảng thời gian hoặc độ dài',
  'how often':'hỏi tần suất','what time':'hỏi mốc giờ cụ thể','since':'kể từ một mốc thời gian',
  'than':'đứng trước vế thứ hai của phép so sánh hơn','unless':'nếu không',
  'although':'mặc dù','even though':'mặc dù','because':'vì, dẫn ý chỉ nguyên nhân',
  'how about':'còn nếu làm việc này thì sao, dùng để gợi ý','let’s':'mình cùng … nhé, dùng để rủ',
  'would you like':'bạn có muốn … không, dùng để mời hoặc đề nghị',
  'enjoy':'thích, theo sau bằng V-ing khi nói về hoạt động',
  'fancy':'thích hoặc muốn làm gì; theo sau bằng V-ing',
  'detest':'rất ghét; theo sau bằng V-ing nếu đứng trước một hoạt động',
  'shouldn’t':'không nên','mustn’t':'không được phép',
  'not true':'tìm phương án trái với thông tin trong bài',
  'closest in meaning':'tìm từ hoặc cụm từ gần nghĩa nhất',
  'main idea':'hỏi ý bao quát, không chỉ hỏi một chi tiết'
};
const signPatterns=Object.entries(signs).map(([term,meaning])=>({term,meaning,pattern:termPattern(term)}));

function readExams() {
  for(const [index,root] of roots.entries()) {
    const grade=index+6;
    for(const file of readdirSync(root).filter(name=>name.endsWith('-practice-dual-mode.html'))) {
      const page=path.join(root,file);
      const html=readFileSync(page,'utf8');
      const original=readFileSync(page.replace('-practice-dual-mode',''),'utf8');
      const bankJson=html.match(/window\.HT_PRACTICE_DATA = (.*?);<\/script>/s)?.[1];
      const bank=bankJson?JSON.parse(bankJson):null;
      const number=file.match(/De_(\d\d)-/u)?.[1];
      const id=bank?.exam.id || 'grade8-hki-source-'+number;
      const raw=grade===8 ? readFileSync(path.join(root,'assets','exam-'+number+'.js'),'utf8').trim().replace(/^const EXAM = /u,'').replace(/;$/u,'')
        : original.match(/<script>\s*const EXAM = (\{.*?\});/s)?.[1];
      assert(raw, 'Không tìm thấy dữ liệu đề gốc của '+file);
      const rows=JSON.parse(raw).sections.flatMap(section=>section.tasks.flatMap(task=>task.questions.map(q=>({q,task,section:section.letter}))));
      assert.equal(new Set(rows.map(row=>row.q.id)).size,rows.length,file);
      if(bank) {
        assert.deepEqual(bank.questions.map(q=>q.id),rows.map(({q})=>String(q.id)),file);
      }
      entries.push({grade,root,file,page,html,id,bank,rows});
    }
  }
}

function answerText(question) {
  if(question.type==='choice'||question.type==='tf'){
    return question.keys.map(key=>question.options[alphabet.indexOf(key)]).map(plain).join(' / ');
  }
  return question.keys.map(plain).join(' / ');
}

function completedSentence(q, section, prompt) {
  if(q.issue || (section!=='B' && section!=='C') || !['choice','gap'].includes(q.type))return;
  const first=q.type==='choice' ? q.options[alphabet.indexOf(q.keys[0])] : q.keys[0];
  const fill=plain(first);
  if(!fill || fill.length>70 || fill.includes(' | ') || /^(?:[A-D](?:\s*&\s*[A-D])?|true|false)$/iu.test(fill))return;
  const blank=/(?:\(\d+\)\s*)?(?:_{2,}|[.…]{3,})/gu;
  if([...prompt.matchAll(blank)].length!==1)return;
  const replacement=/^(?:no article|Ø)$/iu.test(fill)?'':' '+fill+' ';
  const text=prompt.replace(/\((?:not[/\s]+)?[a-z]+(?:\s*\/\s*[a-z]+)?\)\s*(?=(?:_{2,}|[.…]{3,}))/giu,'');
  return text.replace(blank,replacement).replace(/\s+([.,?!])/gu,'$1')
    .replace(/([.?!])\1+/gu,'$1').replace(/\s+/gu,' ').trim();
}

function translationKey({q}) {
  return JSON.stringify([q.type,keyText(q.prompt||q.readingContext),keyText(answerText(q))]);
}

function pronunciation(q,task) {
  const prompt=plain([q.prompt,q.subheading,task.title].join(' '));
  const stress=/stress|trọng âm/u.test((prompt+' '+q.note).toLowerCase());
  if(!stress && !q.pronunciation && !/pronounced|phát âm|đuôi.*\//iu.test(prompt+' '+q.note))return;
  const group=(q.options??[]).map(option=>{
    const printed=plain(option);
    const corrected=printed.toLowerCase()==='livestoke' && /in nhầm livestoke/iu.test(q.note)?'livestock':printed;
    const phonetic=ipa[corrected.toLowerCase()];
    const underline=option.match(/<u>([^<]+)<\/u>/iu)?.[1];
    if(!phonetic || (stress ? !phonetic[2] : (!underline||phonetic[2])))return null;
    const [ipaText,focus,syllable]=phonetic;
    if(!stress && !/^(?:ed|es|i|a|g)$/iu.test(underline)) return null;
    // A dictionary entry may describe a different underlined sound in another question.
    if(!stress && !{
      ed:['/ɪd/','/t/','/d/'],es:['/ɪz/','/z/','/s/'],i:['/aɪ/','/ɪ/'],
      a:['/e/','/eɪ/'],g:['/ɡ/','/dʒ/']
    }[underline.toLowerCase()]?.includes(focus))return null;
    return {word:printed,ipa:ipaText,focus,note:stress?'Trọng âm ở âm tiết '+syllable:
      'Phần "'+underline+'" đọc '+focus+'.'};
  });
  return group.length>=3 && group.every(Boolean)?group:undefined;
}

function buildNotes(entry, index) {
  const {id,rows,bank}=entry;
  const row=rows[index];
  const {q,task,section}=row;
  const [translatedDirect,evidenceDirect]=bilingual[id]?.[q.id]??[];
  const correction=corrections[id]?.[q.id];
  const pending=bank ? !bank.questions[index].autoGrade
    : q.pending || (id==='grade8-hki-source-04'&&q.id===3) || (id==='grade8-hki-source-11'&&q.id===32);
  if(pending) {stats.pending++;return null;}

  const answer=correction?.option ? plain(q.options[alphabet.indexOf(correction.option)])
    : correction?.accepted?.join(' / ') || answerText(q);
  const prompt=plain(q.prompt||q.readingContext);
  const talkOrReading=section==='A'||section==='C';
  const notes={};
  if(correction){
    notes.correction=correction;
    if(correction.pending)stats.pending++;
  }
  const existingTranslation=plain(q.translation);
  const translation=translatedDirect || translations.get(translationKey(row));
  if(existingTranslation||translation) stats.translated++;
  if(!existingTranslation&&translation) {notes.translation=translation;stats.newTranslations++;}
  const completed=fixedSentences[id]?.[q.id] || completedSentence(q,section,prompt);
  if(completed)notes.completed=completed;

  const corpus=section==='A' ? (task.audio?.[1]??[]).map(([,line])=>line) : (task.passage??[]);
  const quote=plain(q.quote);
  if(talkOrReading && quote && corpus.some(line=>evidenceKey(line).includes(evidenceKey(quote))) &&
    // Do not promote an excerpt that still contains the gap the student is filling.
    !/_{2,}|…{2,}|\(\d+\)\s*[….]{3,}/u.test(quote)) {
    notes.evidence=quote;
    stats.evidence++;
    const translatedQuote=evidenceDirect||evidenceTranslations.get(evidenceKey(quote));
    if(translatedQuote){notes.evidenceTranslation=translatedQuote;stats.evidenceTranslations++;}
  }
  if(!talkOrReading || q.type==='gap'){
    const match=Object.entries(topics).find(([, [{description,sign}]])=>
      description.test(q.note.toLowerCase()) && sign.test([prompt,answer,plain(q.note)].join(' ')));
    if(match){notes.topic=match[0];stats.topics++;}
  }
  const source=[prompt,answer,notes.evidence].filter(Boolean).join(' ');
  const meanings=wordPatterns.filter(({pattern})=>pattern.test(source));
  const relevance=({pattern})=>Number(pattern.test(prompt))*2+Number(pattern.test(answer))*3+
    Number(pattern.test(plain(q.note)))*2;
  const glossary=plain(q.note).match(/(?:^|[.!?]\s+)[“"']?([A-Za-z][A-Za-z ’'-]{1,39})[”"']?\s+(?:nghĩa là|có nghĩa là|tức là)\s+([^.!?;]{3,120})/u);
  if(glossary && termPattern(glossary[1]).test(source)){
    const term=glossary[1].trim();
    if(!meanings.some(word=>word.term.toLowerCase()===term.toLowerCase())){
      meanings.push({term,meaning:glossary[2].trim(),pattern:termPattern(term)});
    }
  }
  const keywords=meanings.sort((a,b)=>relevance(b)-relevance(a)||b.term.length-a.term.length)
    .slice(0,2).map(({term,meaning,pattern})=>({term,meaning,clue:
      (section==='A'||section==='C') && (pattern.test(answer)||pattern.test(prompt) && pattern.test(notes.evidence??''))}));
  const sign=signPatterns.find(({term,pattern})=>pattern.test(prompt) &&
    !keywords.some(word=>word.term.toLowerCase()===term.toLowerCase()));
  if(sign)keywords.unshift({term:sign.term,meaning:sign.meaning,clue:true});
  if(keywords.length){notes.keywords=keywords;stats.keywords++;}
  const sounds=pronunciation(q,task);
  if(sounds){notes.pronunciation=sounds;stats.pronunciation++;}
  if(notes.topic||notes.keywords||notes.translation||notes.evidenceTranslation||notes.pronunciation||notes.completed)stats.enhanced++;
  return Object.keys(notes).length?notes:null;
}

function linkLessonUi(entry) {
  const assetRoot=entry.html.match(/href="([^"]*shared-practice\/)dual-mode\.css/u)?.[1];
  assert(assetRoot,entry.file);
  const original=entry.html;
  const eol=original.includes('\r\n')?'\r\n':'\n';
  const css='  <link rel="stylesheet" href="'+assetRoot+'hki-learning.css?v=1">'+eol;
  const scripts='  <script defer src="'+assetRoot+'hki-notes-'+entry.grade+'.js?v=2"></script>'+eol+
    '  <script defer src="'+assetRoot+'hki-learning.js?v=1"></script>'+eol;
  const next=original.replace(/^.*\/hki-learning\.css.*\r?\n/mu,'')
    .replace(/^.*\/hki-(?:notes-\d|learning)\.js.*\r?\n/gmu,'')
    .replace(/(^.*\/dual-mode\.css[^\n]*\n)/mu,'$1'+css)
    .replace(/(\/dual-progress\.js)(?:\?v=hki-learning)?"/u,'$1?v=hki-learning"')
    .replace(/(\/dual-mode-engine\.js\?v=[^"&]+)(?:&amp;hki=1)?"/u,'$1&amp;hki=1"')
    .replace(/(^.*src="[^"]*\/dual-mode-engine\.js[^\r\n]*\r?\n)/mu,scripts+'$1');
  assert(next.includes(scripts),entry.file);
  writeFileSync(entry.page,next);
}

readExams();
for(const {id,rows} of entries)for(const row of rows){
  const [translated,evidence]=bilingual[id]?.[row.q.id]??[];
  const key=translationKey(row);
  if(translated && plain(row.q.prompt||row.q.readingContext).length>12 && !row.q.pronunciation)translations.set(key,translated);
  if(evidence && row.q.quote)evidenceTranslations.set(evidenceKey(row.q.quote),evidence);
}
for(const [index] of roots.entries()) {
  const grade=index+6;
  const exams=entries.filter(entry=>entry.grade===grade);
  const output={topics:{},exams:{}};
  for(const entry of exams){
    stats.games[grade]=(stats.games[grade]??0)+1;
    stats.questions+=entry.rows.length;
    const records={};
    output.exams[entry.id]=records;
    for(const [i,{q}] of entry.rows.entries()){
      const notes=buildNotes(entry,i);
      if(notes){
        if(notes.topic)output.topics[notes.topic]=knownTopics[notes.topic];
        records[q.id]=notes;
      }
    }
    if(process.argv.includes('--all') || (process.argv.includes('--sample') && entry.file===sample))linkLessonUi(entry);
  }
  if(process.argv.includes('--all') || (grade===8&&process.argv.includes('--sample'))){
    // One record per line keeps per-question edits reviewable.
    const serialized=JSON.stringify(output,null,2).replace(/"(\d+)": \{\n([\s\S]*?)\n      \}(,?)/gu,
      (_,id,fields,comma)=>'"'+id+'": '+JSON.stringify(JSON.parse('{\n'+fields+'\n}'))+comma);
    writeFileSync(path.join(shared,'hki-notes-'+grade+'.js'),'/* Generated by tools/build-hki-learning-notes.mjs. */\nwindow.HT_HKI_NOTES = '+serialized+';\n');
  }
}
console.log(JSON.stringify(stats));
