const root = 'grade-6/De_thi_cuoi_HK_1';

export const grade6HkiSchools = {
  '01': '',
  '02': 'THCS Trực Nội',
  '03': 'THCS Trực Hưng',
  '04': 'THCS Trực Khang',
  '05': 'THCS Trực Mỹ',
  '06': 'THCS Trực Thuận',
  '07': 'THCS Trực Đại',
  '09': 'THCS Trực Thái',
  '10': 'THCS Trực Cường',
  '11': 'THCS Ninh Cường',
  '12': 'THCS Trực Hùng'
};

export const grade6HkiExamPath = number => `${root}/HT_English_Grade6_HKI_De_${number}.html`;
export const grade6HkiGamePath = number => `${root}/HT_English_Grade6_HKI_De_${number}-practice-dual-mode.html`;
export const grade6HkiNumber = href => href.match(/^grade-6\/De_thi_cuoi_HK_1\/HT_English_Grade6_HKI_De_(\d{2})(?:-practice-dual-mode)?\.html$/u)?.[1];
export const GRADE6_HKI_UNIT = 'Đề thi cuối học kỳ 1';
export const GRADE6_HKI_GAMES_RELEASE_ID = '0e4b6662ea73fdc6b2d43d4c2f8aea8455e99436';

const examNumbers = Object.keys(grade6HkiSchools).sort();
export const grade6HkiGameAdditions = examNumbers.map((number, index) => ({
  grade: 'Grade 6',
  unit: GRADE6_HKI_UNIT,
  lesson: {
    title: `Game đề số ${Number(number)} – ${grade6HkiSchools[number] || 'Chưa phân loại'}`,
    href: grade6HkiGamePath(number)
  },
  before: examNumbers[index + 1] && grade6HkiExamPath(examNumbers[index + 1])
}));
