import {data, names} from './core.js';
import {validateExams} from './ai20k-catalog.js';

const letters = 'ABCD';
const objectivePoints = 90 / 29;
const essayPoints = 10;
const objective = (id, module, prompt, answers, correct, reasons, lesson) => ({
  id, module, prompt, type: 'mcq', points: objectivePoints, answer: letters[correct],
  options: answers.map((text, index) => ({key: letters[index], text})),
  explanation: reasons[correct],
  distractors: Object.fromEntries(reasons.flatMap((reason, index) => index === correct ? [] : [[letters[index], reason]])),
  long: lesson,
});
const essay = (id, module, prompt, model_answer, criteria) => ({
  id, module, prompt, model_answer, type: 'essay', points: essayPoints,
  rubric: criteria.map(criterion => ({criterion, points: essayPoints / criteria.length})),
  explanation: 'Tự đối chiếu với rubric và bài tham khảo.',
});

export function topicPapers(pilot, plan, additions) {
  if (additions.version !== 1) throw Error('Phiên bản chuyên đề VinUni chưa được hỗ trợ.');
  return validateExams([...letters].map(module => {
    const seeded = pilot.questions.filter(q => q.id.startsWith('VAP-' + module)).map(q => {
      const answer = q.options.findIndex(option => q.correctOptionIds.includes(option.optionId));
      const prompt = q.code ? q.prompt + '\n\n```\n' + q.code + '\n```' : q.prompt;
      const lesson = [q.teaching.concept, ...q.teaching.steps, q.teaching.workedExample,
        'Vận dụng: ' + plan.extensions[q.id].task, 'Đối chiếu: ' + plan.extensions[q.id].answer].join('\n\n');
      return objective(q.id, module, prompt, q.options.map(o => o.text), answer, q.options.map(o => o.explanation), lesson);
    });
    const authored = additions.modules[module].map(q => {
      if (q.reasons.length !== 4 || !q.reasons.every(line => typeof line === 'string' && line.trim()) ||
          new Set(q.options.map(choice => choice.normalize('NFC').toLocaleLowerCase('vi').trim())).size !== 4) {
        throw Error('Câu chuyên đề không đủ 4 phương án và lời giải: ' + q.id);
      }
      return objective(q.id, module, q.prompt, q.options, q.correct, q.reasons, q.topic + '\n\n' + q.reasons[q.correct]);
    });
    const written = pilot.essays.find(q => q.id.startsWith('VAP-' + module));
    const open = written ? essay(written.id, module, written.prompt, plan.sampleAnswers[written.id], written.rubric) :
      essay('VT-D-E01', module, additions.essayD.prompt, additions.essayD.model, additions.essayD.criteria);
    if (seeded.length + authored.length !== 29) throw Error('Chuyên đề ' + module + ' phải đủ 29 câu trắc nghiệm.');
    return {id: 'VT' + module, kind: 'topic', code: 'Chuyên đề ' + module, title: names[module],
      duration_minutes: 45, total_points: 100, questions: [...seeded, ...authored, open]};
  }));
}

export async function loadTopics() {
  const [pilot, plan, additions] = await Promise.all(
    ['vinuni-pilot-v1', 'vinuni-plan-v1', 'vinuni-topics-v1'].map(data)
  );
  return topicPapers(pilot, plan, additions);
}
