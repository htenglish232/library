// Apply the final-term source's answer rules to the shared practice UI.
(() => {
  'use strict';
  const {evaluate} = HTPracticeModel;
  const normalize = (text, requireQuestionMark = false) => {
    const value = text.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1')
      .replace(/"\s+/g, '"').trim();
    return requireQuestionMark ? value : value.replace(/\.$/, '');
  };

  HTPracticeModel.evaluate = (question, value, fields) => {
    if (!question.autoGrade || question.kind === 'choice') return evaluate(question, value, fields);
    if (question.sourceType === 'order-dialog') return question.accepted.includes(value);
    const input = question.kind === 'multi-text' ? fields.map(value => value.trim()).join(' | ') : value.trim();
    const {gradingStarter, accepted} = question;
    const answer = gradingStarter && !normalize(input).startsWith(normalize(gradingStarter) + ' ')
      ? gradingStarter + ' ' + input : input;
    const requireQuestionMark = accepted.some(key => key.endsWith('?'));
    return accepted.some(key => normalize(answer, requireQuestionMark) === normalize(key, requireQuestionMark))
      || (question.acceptBareAnswer === true && normalize(input) === normalize(accepted[0]));
  };
})();
