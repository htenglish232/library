import {grade7HkiExams} from '../assets/grade7-hki-games.js';
import {buildFinalTermGames} from './build-final-term-games.mjs';

buildFinalTermGames({
  grade: 7,
  entries: grade7HkiExams,
  templatePath: 'grade-7/De_thi_GHK_1/3_THCS_Truc_Cuong/practice-dual-mode.html',
  templateSourceLink: '3%20THCS%20Truc%20Cuong.html',
  sourcePattern: /^THCS_(?!.*-practice-dual-mode\.html$).+\.html$/u,
  verify: process.argv.includes('--verify')
});
