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
import stepsPt from './steps.pt.js';
import stepsEn from './steps.en.js';

// original: the exam's own subject text, when we have it (see tools/add-subject.py).
// originalPt: its Portuguese translation (subjects.pt.js), with the same examples.
// steps / stepsEn: the "learn step by step" steps, in Portuguese (steps.pt.js) and English (steps.en.js).
export const exercises = [...level1, ...level2, ...level3, ...level4]
  .map((e) => ({
    ...e,
    original: subjects[e.id] ?? null,
    originalPt: subjectsPt[e.id] ?? null,
    // guard: grademe checks heap use (src/guard.js) when the subject allows malloc or free
    guard: /\b(malloc|free)\b/.test(e.allowed),
    steps: stepsPt[e.id]?.map(([title, body]) => ({ title, body })) ?? [],
    stepsEn: stepsEn[e.id]?.map(([title, body]) => ({ title, body })) ?? null,
  }));
export const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
export const byLevel = (n) => exercises.filter((e) => e.level === n);
export const LEVELS = [1, 2, 3, 4];
