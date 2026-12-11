// Checks every exercise's tests against a reference solution compiled with the system gcc:
// for each test, the real program's output must equal ref(args).
// Usage: node tools/check-tests.mjs   (needs gcc)
import { exercises } from '../src/exercises/index.js';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOL = join(dirname(fileURLToPath(import.meta.url)), 'solutions');
const out = mkdtempSync(join(tmpdir(), 'exam02-'));
let bad = 0;
for (const ex of exercises) {
  if (ex.stepsEn?.length !== ex.steps.length) {
    console.log(`FAIL L${ex.level} ${ex.id}: ${ex.steps.length} passos em PT, ${ex.stepsEn?.length ?? 0} em EN`);
    bad++;
  }
  const src = join(SOL, `${ex.id}.c`);
  if (!existsSync(src)) { console.log(`skip L${ex.level} ${ex.id} (sem solução de referência)`); continue; }
  const files = [src];
  if (ex.kind === 'function') {
    files.push(join(out, `${ex.id}__main.c`));
    writeFileSync(files[1], ex.testMain);
  }
  for (const [name, data] of Object.entries(ex.extraFiles ?? {})) writeFileSync(join(out, name), data);
  const bin = join(out, ex.id);
  execFileSync('gcc', ['-Wall', '-Wextra', '-Werror', '-I', out, ...files, '-o', bin]);
  let fails = 0;
  for (const args of ex.tests) {
    const r = spawnSync(bin, args, { encoding: 'utf8' });
    const exp = ex.ref(args);
    if (r.stdout !== exp) {
      fails++;
      console.log(`  ${ex.id} ${JSON.stringify(args)}\n    ref = ${JSON.stringify(exp)}\n    gcc = ${JSON.stringify(r.stdout)}`);
    }
  }
  console.log(`${fails ? 'FAIL' : 'ok  '} L${ex.level} ${ex.id} (${ex.tests.length} testes)`);
  bad += fails;
}
process.exit(bad ? 1 : 0);
