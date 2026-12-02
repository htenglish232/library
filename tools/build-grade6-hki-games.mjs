import {grade6HkiExamPath, grade6HkiGamePath, grade6HkiSchools} from '../assets/grade6-hki-games.js';
import {buildFinalTermGames} from './build-final-term-games.mjs';

buildFinalTermGames({
  grade: 6,
  entries: Object.keys(grade6HkiSchools).sort().map(number => ({
    number, school: grade6HkiSchools[number], source: grade6HkiExamPath(number), game: grade6HkiGamePath(number)
  })),
  templatePath: 'grade-6/De_thi_GHK_1/1_THCS_Truc_Cuong/practice-dual-mode.html',
  templateSourceLink: '1%20THCS%20Truc%20Cuong.html',
  sourcePattern: /^HT_English_Grade6_HKI_De_\d{2}\.html$/u,
  verify: process.argv.includes('--verify')
});
