// All exercises. Subjects and explanations are written for this project.
//
// Each exercise:
//   id, level, file, allowed        name, exam level, file to hand in, allowed functions
//   kind                            'program' (has its own main) or 'function'
//   prototype                       (functions) the prototype to implement
//   subject                         HTML summary in Portuguese (side panel)
//   starter                         initial code in training mode (exam mode starts empty)
//   testMain                        (functions) a main.c that calls the function and prints
//   extraFiles                      { name: text } extra files given in the workspace (e.g. ft_list.h)
//   tests                           list of argument lists given to the program / test main
//   ref(args)                       the expected stdout for those arguments
//   (steps come from steps.pt.js / steps.en.js, added below)
import level1 from './level1.js';
import level2 from './level2.js';
import level3 from './level3.js';
import level4 from './level4.js';
import subjects from './subjects.js';
import subjectsPt from './subjects.pt.js';

// original: the exam's own subject text, when we have it (see tools/add-subject.py).
// originalPt: its Portuguese translation (subjects.pt.js), with the same examples.
// steps / stepsEn: the "learn step by step" steps, in Portuguese (steps.pt.js) and English (steps.en.js).
// quiz / quizEn: the quick quiz shown after the last step (quiz.pt.js, quiz.en.js).
//   They are all loaded only when needed: call loadSteps() first (until then they are null).
export const exercises = [...level1, ...level2, ...level3, ...level4]
  .map((e) => ({
    ...e,
    original: subjects[e.id] ?? null,
    originalPt: subjectsPt[e.id] ?? null,
    // guard: grademe checks heap use (src/guard.js) when the subject allows malloc or free
    guard: /\b(malloc|free)\b/.test(e.allowed),
    steps: null,
    stepsEn: null,
    quiz: null,
    quizEn: null,
  }));

let stepsPromise = null;
/** Loads the steps of every exercise (a separate file, so the first page load stays small). */
export function loadSteps() {
  stepsPromise ??= Promise.all([
    import('./steps.pt.js'), import('./steps.en.js'), import('./quiz.pt.js'), import('./quiz.en.js'),
  ]).then(([pt, en, qpt, qen]) => {
    const toSteps = (list) => list?.map(([title, body]) => ({ title, body })) ?? null;
    // quiz: the first option is the right one; the page shuffles them
    const toQuiz = (list) => list?.map(([q, options, why]) => ({ q, options, why })) ?? null;
    for (const e of exercises) {
      e.steps = toSteps(pt.default[e.id]) ?? [];
      e.stepsEn = toSteps(en.default[e.id]);
      e.quiz = toQuiz(qpt.default[e.id]);
      e.quizEn = toQuiz(qen.default[e.id]);
    }
  });
  return stepsPromise;
}
export const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
export const byLevel = (n) => exercises.filter((e) => e.level === n);
export const LEVELS = [1, 2, 3, 4];
