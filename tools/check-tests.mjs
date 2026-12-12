// Checks every exercise's tests against a reference solution compiled with the system gcc:
// for each test, the real program's output must equal ref(args).
// Also runs RANDOM_TESTS (default 300) random tests per exercise, from src/exercises/random.js.
// Usage: node tools/check-tests.mjs   (needs gcc)
import { exercises, loadSteps } from '../src/exercises/index.js';
import { randomTests } from '../src/exercises/random.js';
import { LESSONS, TRAIL, LESSON_ORDER } from '../src/trail/lessons.js';
import { RATINGS } from '../src/trail/ratings.js';
import { GUARD_H, GUARD_C, readGuard } from '../src/guard.js';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

await loadSteps();
const SOL = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'solutions');
const out = mkdtempSync(join(tmpdir(), 'exam02-'));
let bad = 0;
const RANDOM = Number(process.env.RANDOM_TESTS ?? 300);
for (const ex of exercises) {
  if (ex.stepsEn?.length !== ex.steps.length) {
    console.log(`FAIL L${ex.level} ${ex.id}: ${ex.steps.length} passos em PT, ${ex.stepsEn?.length ?? 0} em EN`);
    bad++;
  }
  // every exercise has a quick quiz, with the same questions (and number of options) in PT and EN
  const shape = (q) => q?.map((x) => x.options.length).join(',') ?? '';
  if (!ex.quiz?.length || shape(ex.quiz) !== shape(ex.quizEn) || ex.quiz.some((x) => x.options.length < 2)) {
    console.log(`FAIL L${ex.level} ${ex.id}: o teste rápido (quiz.pt.js / quiz.en.js) falta ou não bate certo`);
    bad++;
  }
  // the Portuguese subject must keep every example line ($> ...) of the original
  const examples = (s) => (s ?? '').split('\n').filter((l) => l.startsWith('$>'));
  if (ex.original && (!ex.originalPt || examples(ex.original).some((l) => !examples(ex.originalPt).includes(l)))) {
    console.log(`FAIL L${ex.level} ${ex.id}: falta a tradução ou um exemplo em subjects.pt.js`);
    bad++;
  }
  const src = join(SOL, `${ex.id}.c`);
  if (!existsSync(src)) { console.log(`skip L${ex.level} ${ex.id} (sem solução de referência)`); continue; }
  // the reference solution may only call the functions the subject allows
  const LIBC = ['write', 'printf', 'malloc', 'free', 'realloc', 'calloc', 'atoi', 'strlen', 'strcpy', 'strdup', 'strcmp', 'exit', 'puts', 'putchar', 'memcpy', 'memset'];
  const code = readFileSync(src, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const forbidden = LIBC.filter((f) => new RegExp(`\\b${f}\\s*\\(`).test(code) && !ex.allowed.split(/[ ,]+/).includes(f));
  if (forbidden.length) {
    console.log(`FAIL L${ex.level} ${ex.id}: a solução usa ${forbidden.join(', ')} (permitidas: ${ex.allowed})`);
    bad++;
  }
  const files = [src];
  if (ex.kind === 'function') {
    files.push(join(out, `${ex.id}__main.c`));
    writeFileSync(files[1], ex.testMain);
  }
  for (const [name, data] of Object.entries(ex.extraFiles ?? {})) writeFileSync(join(out, name), data);
  const bin = join(out, ex.id);
  const guard = [];
  if (ex.guard) {
    writeFileSync(join(out, '__guard.h'), GUARD_H);
    writeFileSync(join(out, '__guard.c'), GUARD_C);
    guard.push('-include', join(out, '__guard.h'), join(out, '__guard.c'));
  }
  // -std=gnu17: newer gcc (15+) defaults to C23, where int (*cmp)() means "no arguments";
  // the exam's gcc uses the older standard, where ft_list_remove_if's prototype is valid
  execFileSync('gcc', ['-std=gnu17', '-Wall', '-Wextra', '-Werror', '-I', out, ...guard, ...files, '-o', bin]);
  let fails = 0;
  // the fixed tests, then random ones (fixed seed, so a failure can be reproduced)
  const random = randomTests(ex.id, 42, RANDOM);
  for (const args of [...ex.tests, ...random]) {
    const r = spawnSync(bin, args, { encoding: 'utf8' });
    const exp = ex.ref(args);
    const heap = readGuard(r.stderr);
    if (heap.error || heap.leak) {
      fails++;
      console.log(`  ${ex.id} ${JSON.stringify(args)}\n    guard: ${JSON.stringify(heap)}`);
    } else if (r.stdout !== exp) {
      fails++;
      console.log(`  ${ex.id} ${JSON.stringify(args)}\n    ref = ${JSON.stringify(exp)}\n    gcc = ${JSON.stringify(r.stdout)}`);
    }
  }
  console.log(`${fails ? 'FAIL' : 'ok  '} L${ex.level} ${ex.id} (${ex.tests.length} testes + ${random.length} aleatórios)`);
  bad += fails;
}
// the concepts trail: every lesson's reference solution passes its own tests (and the
// starter does not), the text exists in both languages, and the order names real things
const placed = TRAIL.flatMap((u) => u.steps);
for (const st of placed) {
  if (st.startsWith('#') ? !exercises.some((e) => e.id === st.slice(1)) : !LESSONS[st]) { console.log(`FAIL trilha: passo desconhecido ${st}`); bad++; }
}
// every exercise once, and a test only uses lessons that come before it
for (const e of exercises) {
  const n = placed.filter((st) => st === `#${e.id}`).length;
  if (n !== 1) { console.log(`FAIL trilha: ${e.id} aparece ${n} vezes`); bad++; }
}
for (const [i, id] of LESSON_ORDER.entries()) {
  for (const u of LESSONS[id].uses ?? []) if (!LESSON_ORDER.slice(0, i).includes(u)) { console.log(`FAIL lição ${id}: usa ${u}, que vem depois`); bad++; }
}
for (const e of exercises) if (!RATINGS[e.id]) { console.log(`FAIL ${e.id}: falta a dificuldade em ratings.js`); bad++; }
for (const [id, l] of Object.entries(LESSONS)) {
  const missing = (l.optional && !l.tests ? ['title', 'body'] : ['title', 'body', 'task']).filter((k) => !l[k]?.pt || !l[k]?.en);
  if (missing.length || !l.rate) { console.log(`FAIL lição ${id}: falta ${missing.join(', ') || 'rate'}`); bad++; }
  if (!TRAIL.some((x) => x.steps.includes(id))) { console.log(`FAIL lição ${id}: não está na trilha`); bad++; }
  if (l.optional && !l.tests) { console.log(`ok   lição ${id} (opcional)`); continue; }
  const build = (code, name) => {
    const dir = mkdtempSync(join(tmpdir(), `lesson-${id}-`));
    const files = [join(dir, 'user.c')];
    writeFileSync(files[0], code);
    if (l.kind === 'function') { files.push(join(dir, 'main.c')); writeFileSync(files[1], l.testMain); }
    const bin = join(dir, name);
    const r = spawnSync('gcc', ['-std=gnu17', '-Wall', '-Wextra', '-Werror', ...files, '-o', bin], { encoding: 'utf8' });
    return r.status === 0 ? bin : (name === 'sol' && console.log(r.stderr), null);
  };
  const run = (bin) => l.tests.filter((args) => spawnSync(bin, args, { encoding: 'utf8' }).stdout !== l.ref(args));
  const sol = build(l.solution, 'sol');
  const fails = sol ? run(sol) : l.tests;
  for (const args of fails) console.log(`  lição ${id} ${JSON.stringify(args)}: ref = ${JSON.stringify(l.ref(args))}, solução = ${JSON.stringify(sol && spawnSync(sol, args, { encoding: 'utf8' }).stdout)}`);
  const starter = build(l.starter, 'starter');
  const starterPasses = starter && !run(starter).length;
  if (starterPasses) console.log(`FAIL lição ${id}: o código inicial já passa nos testes`);
  console.log(`${fails.length || !sol || starterPasses ? 'FAIL' : 'ok  '} lição ${id} (${l.tests.length} testes)`);
  bad += fails.length + (sol ? 0 : 1) + (starterPasses ? 1 : 0);
}
process.exit(bad ? 1 : 0);
