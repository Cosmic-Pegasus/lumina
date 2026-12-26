import { resultOf } from './Extract';
import { scoreOf } from './Written';

/** Every single question of a level with how it went: [{ task, sub, result }]. An extract counts each of its questions. */
export function resultsOf(tasks, { mcqAnswers, extractStates, subjectiveStates }) {
  return tasks.flatMap((task) => {
    if (task.kind === 'mcq') return [{ task, result: resultOf(mcqAnswers[task.id]) }];
    if (task.kind === 'extract') return task.subs.map((s, sub) => ({ task, sub, result: resultOf(extractStates[`${task.id}-${s.sub_no}`]) }));
    const state = subjectiveStates[task.id];
    const { got, of } = scoreOf(task, state);
    return [{ task, result: !state?.revealed ? '' : got === of ? 'right' : got > 0 ? 'again' : 'seen', got, of }];
  });
}
