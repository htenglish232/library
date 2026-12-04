import {GRADE7_DUAL_ID,GRADE7_DUAL_LINKS} from './grade7-dual-links.js';
import {GRADE6_DUAL_ID, GRADE6_DUAL_LINKS} from './grade6-dual-links.js';
import {GRADE8_PILOT_DUAL_ID, GRADE8_PILOT_DUAL_LINKS, GRADE8_REMAINING_DUAL_ID, GRADE8_REMAINING_DUAL_LINKS} from './grade8-dual-links.js';
import { LEGACY_RELEASE_IDS, storedCatalogData } from './catalog-data.js?v=20261128-grade3-review';
import { GRADE6_HKI_GAMES_RELEASE_ID, grade6HkiGameAdditions } from './grade6-hki-games.js';
import { GRADE7_HKI_RELEASE_ID, grade7HkiExamAdditions, GRADE7_HKI_GAMES_RELEASE_ID, grade7HkiGameAdditions } from './grade7-hki-games.js';
export const RELEASE_ID = '946b05b6d128cd88ac8ba09431cb645ae80a453d';
// Newly published main-branch links; never writes to Firebase.
// Existing server titles, visibility, custom items and ordering are preserved.
const GRAMMAR_ADDITIONS = [
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 13 Future – Will: Affirmatives & Negatives",
      "href": "grade-5/Bo_Tro_Ngu_Phap/unit_13_future_will.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  },
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 14 Future – Will: Yes/No & What Questions",
      "href": "grade-5/Bo_Tro_Ngu_Phap/unit_14_future_will_yes_no_questions_what_questions_worksheet.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  },
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 15 Future – Be Going To",
      "href": "grade-5/Bo_Tro_Ngu_Phap/unit_15_future_be_going_to.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  },
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 16 Future – Be Going To: Questions",
      "href": "grade-5/Bo_Tro_Ngu_Phap/unit_16_future_be_going_to.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  },
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 17 Adverbs of Manner",
      "href": "grade-5/Bo_Tro_Ngu_Phap/unit_17_adverbs_of_manner.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  },
  {
    "grade": "Grade 5",
    "unit": "Bổ trợ ngữ pháp",
    "lesson": {
      "title": "Unit 18 Adverbs of Frequency I",
      "href": "grade-5/Bo_Tro_Ngu_Phap/UNIT_18_ ADVERBS OF FREQUENCY I.html"
    },
    "before": "grade-5/Bo_Tro_Ngu_Phap/unit_3_MANY  MUCH  A LOT OF.html"
  }
];

export const IELTS_RELEASE_ID = 'c16c5eb75c40c0b52a58622a499b446ae1fdd356';
export const GAME_RELEASE_ID = '534b1a208c7893c70f0662515e7081feec8755b5';
export const PILOT_GAME_RELEASE_ID = '7f466cf81c99e23c6b4cd039ec983d453ad0558c';
export const DUAL_GAME_RELEASE_ID = '53127f09114b784cf86528e5df88fbf89443b5d8';
export const DUAL_GAME_ADDITION = {
  grade: 'Grade 8', unit: 'Đề thi GHK1', unitType: 'exam-folder',
  lesson: {title: 'Game đề số 1 – THCS Trực Tuấn (2 chế độ)', href: 'grade-8/De_thi_GHK1/1_THCS Truc Tuan/truc-tuan-dual-mode.html'},
  before: 'grade-8/De_thi_GHK1/2_THCS Dao Su Tich/2. THCS Dao Su Tich.html'
};
export const PILOT_GAME_ADDITIONS = [
  {school: 'Trực Khang', folder: '11_THCS_Truc_Khang', count: 42, before: '12_THCS_Truc_Hung/12 THCS Truc Hung.html'},
  {school: 'Trực Hùng', folder: '12_THCS_Truc_Hung', count: 43, before: '13_THCS_Dao_Su_Tich/13 THCS Dao Su Tich.html'},
  {school: 'Trực Chính', folder: '19_THCS_Truc_Chinh', count: 42, before: '20_THCS_Co_Le/20 THCS Co Le.html'},
].map(({school, folder, count, before}) => ({
  grade: 'Grade 8', unit: 'Đề thi GHK1', unitType: 'exam-folder',
  lesson: {title: `Game luyện đề · THCS ${school} (${count} câu)`, href: `grade-8/De_thi_GHK1/${folder}/practice-game-pilot.html`},
  before: `grade-8/De_thi_GHK1/${before}`,
}));
const GRADE6_REWRITE_RELEASE_ID = '0e09c55a34116a27ba5f16c4a055da32e5b558f1';
const GRADE6_REWRITE_ADDITIONS = [{
  grade: 'Grade 6', unit: 'Viết lại câu',
  lesson: {title: 'Game Chém Hoa Quả – Viết lại câu (70 câu)', href: 'grade-6/viet-lai-cau/game-chem-hoa-qua.html'}
}];
const GRADE6_HKI_RELEASE_ID = '969c0d0bb3bc4221588d4f3b8b23743d44acdd9a';
const GRADE6_HKI_ADDITIONS = ['01', '02', '03', '04', '05', '06', '07', '09', '10', '11', '12'].map(number => ({
  grade: 'Grade 6', unit: 'Đề thi cuối học kỳ 1',
  lesson: {title: `Đề ${number}`, href: `grade-6/De_thi_cuoi_HK_1/HT_English_Grade6_HKI_De_${number}.html`}
}));
const GRADE8_HKI_RELEASE_ID = '817923b4d7a4c656d2fde5f5cda78898e4fc95f1';
const GRADE8_HKI_ADDITIONS = [
  ['01', 'THCS Trực Thanh'],
  ['02', 'THCS Trực Nội'],
  ['03', 'THCS Trực Hưng'],
  ['04', 'THCS Trực Khang'],
  ['05', 'THCS Trực Mỹ'],
  ['06', 'THCS Trực Thuận'],
  ['09', 'THCS Trực Thái'],
  ['10', 'THCS Trực Cường'],
  ['11', 'THCS Ninh Cường'],
  ['12', 'THCS Trực Hùng']
].map(([number, school]) => ({
  grade: 'Grade 8', unit: 'Đề thi cuối học kỳ 1', unitType: 'exam-folder',
  lesson: {
    title: `Đề số ${Number(number)} – ${school}`,
    href: `grade-8/De_thi_HKK_1/HT_English_Grade8_HKI_De_${number}.html`
  }
}));
const GRADE3_EXAM_RELEASE_ID = LEGACY_RELEASE_IDS.grade3Exam;
const GRADE3_EXAM_ADDITIONS = [{
  grade: 'Grade 3', unit: 'ĐỀ THI GHK 1',
  lesson: {title: 'Đề 1 – Global Success 3', href: 'grade-3/De_thi_GHK_1/de-1.html'}
}];
const GRADE3_GHK1_DE4_RELEASE_ID = LEGACY_RELEASE_IDS.grade3Exam4;
const GRADE3_GHK1_DE4_ADDITIONS = [{
  grade: 'Grade 3', unit: 'ĐỀ THI GHK 1',
  lesson: {title: 'Đề 4 – Global Success 3', href: 'grade-3/De_thi_GHK_1/de-4.html'}
}];
const GRADE3_GHK1_MORE_RELEASE_ID = LEGACY_RELEASE_IDS.grade3MoreExams;
const GRADE3_GHK1_MORE_ADDITIONS = [
  {grade: 'Grade 3', unit: 'ĐỀ THI GHK 1', lesson: {title: 'Đề 2 – Global Success 3', href: 'grade-3/De_thi_GHK_1/de-2.html'}, before: 'grade-3/De_thi_GHK_1/de-4.html'},
  {grade: 'Grade 3', unit: 'ĐỀ THI GHK 1', lesson: {title: 'Đề 3 – Global Success 3', href: 'grade-3/De_thi_GHK_1/de-3.html'}, before: 'grade-3/De_thi_GHK_1/de-4.html'},
  {grade: 'Grade 3', unit: 'ĐỀ THI GHK 1', lesson: {title: 'Đề 5 – Global Success 3', href: 'grade-3/De_thi_GHK_1/de-5.html'}}
];
const GRADE5_HKI_RELEASE_ID = LEGACY_RELEASE_IDS.grade5Hki;
const GRADE5_HKI_ADDITIONS = [1, 2, 3, 4, 5].map(n => ({
  grade: 'Grade 5', unit: 'Đề thi HK I Grade 5',
  lesson: {title: `Đề ${n} – Học kỳ I · Global Success 5`, href: `grade-5/De_Thi_HK1/de-${n}.html`}
}));
const GRADE3_GRAMMAR_RELEASE_ID = 'a4c23839593d66f5fc64dbb54bb265222a0d2fd0';
const GRADE3_GRAMMAR_ADDITIONS = [
  ["Unit 01 – Person / Place / Thing / Animal", '01_Unit_01_Person_Place_Thing_Animal.html'],
  ["Unit 02 – A / An + Noun", '02_Unit_02_A_An_Noun.html'],
  ["Unit 03 – The + Noun", '03_Unit_03_The_Noun.html'],
  ["Unit 04 – Noun + -s / -es", '04_Unit_04_Noun_s_es.html'],
  ["Review 01 – Units 01–04", '05_Review_01.html'],
  ["Unit 05 – I / You / He / She / It", '06_Unit_05_I_You_He_She_It.html'],
  ["Unit 06 – We / You / They", '07_Unit_06_We_You_They.html'],
  ["Unit 07 – This / That", '08_Unit_07_This_That.html'],
  ["Unit 08 – These / Those", '09_Unit_08_These_Those.html'],
  ["Review 02 – Units 05–08", '10_Review_02.html'],
  ["Unit 09 – Pronoun + Be", '11_Unit_09_Pronoun_Be.html'],
  ["Unit 10 – Pronoun + Be + Not", '12_Unit_10_Pronoun_Be_Not.html'],
  ["Unit 11 – Am / Are / Is …?", '13_Unit_11_Am_Are_Is.html'],
  ["Unit 12 – Who / What + Be …?", '14_Unit_12_Who_What_Be.html'],
  ["Review 03 – Units 09–12", '15_Review_03.html'],
  ["Unit 13 – Adjective + Noun", '16_Unit_13_Adjective_Noun.html'],
  ["Unit 14 – Be + Adjective", '17_Unit_14_Be_Adjective.html'],
  ["Unit 15 – Adjective + Noun = Be + Adjective", '18_Unit_15_Adjective_Noun_Be_Adjective.html'],
  ["Unit 16 – Numbers", '19_Unit_16_Numbers.html'],
  ["Review 04 – Units 13–16", '20_Review_04.html'],
  ["Unit 17 – Like / Likes", '21_Unit_17_Like_Likes.html'],
  ["Unit 18 – Have / Has", '22_Unit_18_Have_Has.html'],
  ["Unit 19 – Don’t / Doesn’t + Like", '23_Unit_19_Dont_Doesnt_Like.html'],
  ["Unit 20 – Do / Does + Like …?", '24_Unit_20_Do_Does_Like.html'],
  ["Review 05 – Units 17–20", '25_Review_05.html'],
  ["Unit 21 – What + Do / Does + Like?", '26_Unit_21_What_Do_Does_Like.html'],
  ["Unit 22 – Can / Can’t", '27_Unit_22_Can_Cant.html'],
  ["Unit 23 – Can …?", '28_Unit_23_Can_Questions.html'],
  ["Unit 24 – It Is + Time / Weather / Season", '29_Unit_24_Time_Weather_Season.html'],
  ["Review 06 – Units 22–24", '30_Review_06.html'],
].map(([title, file]) => ({
  grade: 'Grade 3', unit: 'Grammar',
  lesson: {title, href: `grade-3/HT_English_Grade_3_Grammar/HTML_Output/${file}`}
}));
const RELEASE_BATCHES = [
  {id: GRADE5_HKI_RELEASE_ID, additions: GRADE5_HKI_ADDITIONS},
  {id: GRADE3_EXAM_RELEASE_ID, additions: GRADE3_EXAM_ADDITIONS},
  {id: GRADE3_GHK1_DE4_RELEASE_ID, additions: GRADE3_GHK1_DE4_ADDITIONS},
  {id: GRADE3_GHK1_MORE_RELEASE_ID, additions: GRADE3_GHK1_MORE_ADDITIONS},
  {id: GRADE3_GRAMMAR_RELEASE_ID, additions: GRADE3_GRAMMAR_ADDITIONS},
  {id: GRADE6_REWRITE_RELEASE_ID, additions: GRADE6_REWRITE_ADDITIONS},
  {id: GRADE6_HKI_RELEASE_ID, additions: GRADE6_HKI_ADDITIONS},
  {id: GRADE6_HKI_GAMES_RELEASE_ID, additions: grade6HkiGameAdditions},
  {id: RELEASE_ID, additions: GRAMMAR_ADDITIONS},
  {id: IELTS_RELEASE_ID, additions: [{
    grade: 'Apps for IELTS', unit: 'IELTS Writing',
    lesson: {title: 'Luyện viết IELTS', href: 'Apps for IELTS/Luyện viết IELTS.html'}
  }]},
  {id: GAME_RELEASE_ID, additions: [{
    grade: 'Grade 8', unit: 'Đề thi GHK1', unitType: 'exam-folder',
    lesson: {title: 'Game luyện đề · THCS Trực Tuấn (42 câu)', href: 'grade-8/De_thi_GHK1/1_THCS Truc Tuan/truc-tuan-game-test.html'},
    before: 'grade-8/De_thi_GHK1/2_THCS Dao Su Tich/2. THCS Dao Su Tich.html'
  }]},
  {id: PILOT_GAME_RELEASE_ID, additions: PILOT_GAME_ADDITIONS},
  {id: DUAL_GAME_RELEASE_ID, additions: [DUAL_GAME_ADDITION]},
  {id: GRADE8_PILOT_DUAL_ID, additions: GRADE8_PILOT_DUAL_LINKS},
  {id: GRADE8_REMAINING_DUAL_ID, additions: GRADE8_REMAINING_DUAL_LINKS},
  {id: GRADE6_DUAL_ID, additions: GRADE6_DUAL_LINKS},
  {id: GRADE7_DUAL_ID, additions: GRADE7_DUAL_LINKS},
  {id: GRADE7_HKI_RELEASE_ID, additions: grade7HkiExamAdditions},
  {id: GRADE7_HKI_GAMES_RELEASE_ID, additions: grade7HkiGameAdditions},
  {id: GRADE8_HKI_RELEASE_ID, additions: GRADE8_HKI_ADDITIONS}
];
export const RELEASE_IDS = RELEASE_BATCHES.map(batch => batch.id);
export const RELEASE_ADDITIONS = RELEASE_BATCHES.flatMap(batch => batch.additions);

// Treat the owned Pages URL and its encoded relative path as the same lesson.
// Keep other sites and query/hash variants distinct; never rewrite stored hrefs.
function lessonKey(href) {
  try {
    const url = new URL(href, 'https://htenglish232.github.io/library/');
    if(url.origin==='https://htenglish232.github.io' && url.pathname.startsWith('/library/') && !url.search && !url.hash)return decodeURIComponent(url.pathname.slice('/library/'.length));
  } catch { /* Validation handles malformed links elsewhere. */ }
  return href;
}

export function addReleaseLessons(serverData, applied = []) {
  const data = structuredClone(serverData);
  const existing = new Set(data.flatMap(g => g.units.flatMap(u => u.lessons.map(l => lessonKey(l.href)))));
  let added = 0;
  for (const {id, additions} of RELEASE_BATCHES) {
    if (applied.includes(id)) continue;
    for (const patch of additions) {
      if (existing.has(lessonKey(patch.lesson.href))) continue; // Includes already-hidden lessons.
      const prefix = patch.lesson.href.slice(0, patch.lesson.href.lastIndexOf('/') + 1);
      let grade = data.find(g => g.grade === patch.grade) || data.find(g => g.units.some(u => u.lessons.some(l => lessonKey(l.href).startsWith(prefix))));
      if (!grade) { grade = {grade: patch.grade, units: []}; data.push(grade); }
      let unit = grade.units.find(u => u.name === patch.unit) || grade.units.find(u => u.lessons.some(l => lessonKey(l.href).startsWith(prefix)));
      if (!unit) { unit = {name: patch.unit, ...(patch.unitType ? {type: patch.unitType} : {}), lessons: []}; grade.units.push(unit); }
      const before = unit.lessons.findIndex(l => l.href === patch.before);
      unit.lessons.splice(before < 0 ? unit.lessons.length : before, 0, structuredClone(patch.lesson));
      existing.add(lessonKey(patch.lesson.href)); added++;
    }
  }
  return {data, added};
}

export function releaseCatalogView(fields, serverData) {
  return addReleaseLessons(serverData, storedCatalogData(fields).releaseApplied).data;
}
