export const GRADE8_HKI_RELEASE_ID = '817923b4d7a4c656d2fde5f5cda78898e4fc95f1';
export const GRADE8_HKI_ADDITIONS = [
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

export const GRADE8_HKI_GAMES_RELEASE_ID = '4c48968d0e9f4b24bee999432237e81e8d5478ab';
const gamePath = source => source.replace(/\.html$/u, '-practice-dual-mode.html');

export const grade8HkiGameAdditions = GRADE8_HKI_ADDITIONS.map((exam, index) => ({
  ...exam,
  lesson: {title: 'Game ' + exam.lesson.title.replace(/^Đề/u, 'đề'), href: gamePath(exam.lesson.href)},
  before: GRADE8_HKI_ADDITIONS[index + 1]?.lesson.href
}));

export const grade8HkiExamPairs = Object.fromEntries(GRADE8_HKI_ADDITIONS.map(({lesson}) => [
  gamePath(lesson.href), lesson.href
]));
