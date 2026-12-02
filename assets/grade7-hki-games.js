const unit = 'Đề thi cuối học kỳ 1';
const schoolNames = [
  'THCS Trực Thanh',
  'THCS Trực Nội',
  'THCS Trực Hưng',
  'THCS Trực Khang',
  'THCS Trực Mỹ',
  'THCS Trực Thuận',
  'THCS Trực Thái',
  'THCS Trực Cường',
  'THCS Ninh Cường',
  'THCS Trực Hùng'
];

export const grade7HkiExams = schoolNames.map(school => {
  const stem = 'grade-7/De_thi_HHK_1/' + school.replaceAll(' ', '_');
  return {school, source: stem + '.html', game: stem + '-practice-dual-mode.html'};
});

export const GRADE7_HKI_RELEASE_ID = 'd4affe5c282bad42bd0ae3726ddb6532bb35a103';
export const grade7HkiExamAdditions = grade7HkiExams.map(({school, source}) => ({
  grade: 'Grade 7', unit, unitType: 'exam-folder',
  lesson: {title: school, href: source}
}));
export const GRADE7_HKI_GAMES_RELEASE_ID = 'db1f852aafe8b8f450948a8cd4902749a926a15b';
export const grade7HkiGameAdditions = grade7HkiExams.map(({school, game}, index) => ({
  grade: 'Grade 7', unit, unitType: 'exam-folder',
  lesson: {title: `Game đề số 1 – ${school}`, href: game},
  before: grade7HkiExams[index + 1]?.source
}));

export const grade7HkiSchoolNames = Object.fromEntries(grade7HkiExams.flatMap(({school, source, game}) => [
  [source, school], [game, school]
]));
export const grade7HkiExamPairs = Object.fromEntries(grade7HkiExams.map(({source, game}) => [game, source]));
