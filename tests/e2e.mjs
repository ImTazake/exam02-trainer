// Browser tests of the built site (dist/): they open it in Chromium and use it like a person would.
// Usage: npm run build && npm run e2e      (needs Playwright's Chromium: npx playwright install chromium)
// Runs in GitHub Actions before every deploy (.github/workflows/pages.yml).
import { chromium, devices } from 'playwright';
import { spawn } from 'node:child_process';
import { exercises } from '../src/exercises/index.js';
import { LESSONS, LESSON_ORDER } from '../src/trail/lessons.js';

const PORT = 4179;
const URL = `http://localhost:${PORT}/`;
// --bypass-lock: another preview of this project (e.g. one you have open) may already be running
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: ['ignore', 'ignore', 'pipe'] });
let serverErr = '';
server.stderr.on('data', (d) => { serverErr += d; });
for (let i = 0; ; i++) {
  try { await fetch(URL); break; } catch { if (i > 100) throw new Error(`vite preview did not start\n${serverErr}`); }
  await new Promise((r) => setTimeout(r, 200));
}

// the compiler is WebAssembly; headless Chromium in containers needs this flag for it
const browser = await chromium.launch({ args: ['--disable-features=WebAssemblyTrapHandler'] });
let failed = 0;
const results = [];

/** A fresh page in Portuguese, with no saved progress; it fails the test on any page error. */
async function page(options = { viewport: { width: 1600, height: 900 } }) {
  const ctx = await browser.newContext(options);
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', 'pt'); });
  return p;
}
const open = async (p, hash) => { await p.goto(URL + hash); await p.reload(); await p.waitForTimeout(500); };
const terminal = (p) => p.evaluate(() => [...document.querySelectorAll('.xterm-rows > div')].map((d) => d.textContent.trimEnd()).join('\n'));
const compilerReady = (p) => p.waitForFunction(() => document.querySelector('#status').dataset.state === 'ready', null, { timeout: 180_000 });
async function setCode(p, code) {
  await p.click('.cm-content');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.keyboard.insertText(code);
}
async function grade(p) {
  await p.keyboard.press('Control+Enter');
  await p.waitForFunction(() => /SUCCESS|FAILURE/.test(document.querySelector('.xterm-rows').textContent), null, { timeout: 120_000 });
  return terminal(p);
}
function assert(ok, message) { if (!ok) throw new Error(message); }

async function test(name, fn) {
  const t0 = Date.now();
  let p;
  try {
    await fn(async (options) => (p = await page(options)));
    assert(!p || !p.errors.length, `erros na página: ${p?.errors.join(' / ')}`);
    results.push(`ok    ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    results.push(`FALHA ${name}\n      ${e.message.split('\n')[0]}`);
  }
  await p?.context().close();
  console.log(results.at(-1));
}

const FIRST_WORD = `#include <unistd.h>

int main(int argc, char **argv)
{
    int i = 0;

    if (argc == 2)
    {
        while (argv[1][i] == ' ' || argv[1][i] == '\\t')
            i++;
        while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
            write(1, &argv[1][i++], 1);
    }
    write(1, "\\n", 1);
    return (0);
}
`;

await test('página inicial', async (newPage) => {
  const p = await newPage();
  await open(p, '');
  assert(await p.isVisible('.hero h1'), 'sem título');
  assert((await p.$$('.levels-grid .level')).length === 4, 'não há 4 níveis');
});

await test('treino: grademe passa com uma solução certa (Ctrl+Enter)', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  await compilerReady(p);
  await setCode(p, FIRST_WORD);
  const out = await grade(p);
  assert(/SUCCESS/.test(out), `esperava SUCCESS:\n${out}`);
  assert(/Próximo sugerido: fizzbuzz/.test(out), 'sem sugestão do próximo exercício');
  assert(await p.isVisible('.ex-title .badge.ok'), 'não ficou marcado como passado');
});

await test('treino: uma solução errada falha, com dica e trace', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  await compilerReady(p);
  await setCode(p, FIRST_WORD.replace("write(1, \"\\n\", 1);", ''));
  const out = await grade(p);
  assert(/FAILURE/.test(out), `esperava FAILURE:\n${out}`);
  assert(/dica:/.test(out), 'sem dica');
  assert(await p.isVisible('#trace'), 'sem botão trace');
  await p.click('#trace');
  assert(await p.isVisible('#trace-dialog[open] .trace-cols'), 'o trace não abriu');
});

await test('treino: escrever num ponteiro NULL dá segmentation fault, como no exame', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  await compilerReady(p);
  await setCode(p, '#include <unistd.h>\nint main(void)\n{\n    char *p = 0;\n\n    *p = 1;\n    write(1, "\\n", 1);\n    return (0);\n}\n');
  const out = await grade(p);
  assert(/Segmentation fault/.test(out), `esperava um segfault:\n${out}`);
});

await test('terminal: man abre o manual, procura e sai com q', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/ft_strcmp');
  await p.click('.xterm');
  await p.keyboard.type('man strcmp\n');
  await p.waitForTimeout(300);
  let out = await terminal(p);
  assert(/strcmp, strncmp - compare two strings/.test(out) && /Manual page strcmp\(3\)/.test(out), `man strcmp:\n${out}`);
  await p.keyboard.type('q');
  await p.waitForTimeout(200);
  await p.keyboard.type('man 2 printf\n');
  await p.waitForTimeout(200);
  assert(/No manual entry for printf in section 2/.test(await terminal(p)), 'man 2 printf devia não existir');
  await p.keyboard.type('man write | cat -e\n');
  await p.waitForTimeout(300);
  out = await terminal(p);
  assert(/Linux man-pages +WRITE\(2\)\$/.test(out), `depois de sair:\n${out}`);
});

await test('treino: testes de exemplo e lista antes do grademe; código das lições a cores', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  const ex = await p.textContent('.practice');
  assert(/\.\/a\.out "FOR PONY" \| cat -e/.test(ex) && /FOR\$/.test(ex) && /Antes do grademe/.test(ex), `testes de exemplo:\n${ex}`);
  await open(p, '#trilha/putchar');
  assert(await p.$('.lesson-body pre span.hl-fn'), 'o código da lição não tem cores');
});

await test('trilha: os desenhos andam passo a passo', async (newPage) => {
  const p = await newPage();
  await p.evaluate(() => { localStorage.setItem('trail:putchar', 'true'); localStorage.setItem('trail:argv', 'true'); });
  await open(p, '#trilha/walk');
  assert(await p.$('.diagram svg'), 'a lição walk não tem desenho');
  const cap0 = await p.textContent('.dg-cap');
  await p.click('.dg-btn[data-dg="1"]');
  const cap1 = await p.textContent('.dg-cap');
  assert(cap0 !== cap1 && /i = 1/.test(cap1), `o passo não mudou: ${cap1}`);
});

await test('aprender: cada exercício tem a solução a correr passo a passo (58), e o exame não', async (newPage) => {
  const p = await newPage();
  const { EX_DIAGRAMS } = await import('../src/exdiagrams.js');
  const ids = exercises.map((e) => e.id);
  const missing = ids.filter((id) => !EX_DIAGRAMS[id] || !EX_DIAGRAMS[id]().length);
  assert(!missing.length, `sem desenho: ${missing.join(', ')}`);
  await open(p, '#aprender/ft_strcmp');
  await p.click('.ex-run summary');
  await p.waitForSelector('.ex-diagram svg');
  await p.click('.ex-diagram .dg-btn[data-dg="1"]');
  await p.click('.ex-diagram .dg-btn[data-dg="1"]');
  assert(/return -1/.test(await p.textContent('.ex-diagram svg')), 'o strcmp devia acabar com return -1');
  await open(p, '#exame');
  await p.click('#start');
  await p.waitForTimeout(400);
  assert(!(await p.$('.ex-run, .diagram, .practice')), 'o exame não pode mostrar desenhos nem testes');
});

await test('exame: o terminal diz o modo e o exame começa', async (newPage) => {
  const p = await newPage();
  await open(p, '#exame');
  const out = await terminal(p);
  assert(/modo: exame/.test(out) && !/exercício:/.test(out), `terminal do exame:\n${out}`);
  await p.click('#start');
  await p.waitForTimeout(500);
  assert(/~\/rendu\//.test(await terminal(p)), 'o exame não começou');
  assert(!(await p.$('.subject-bar .seg')), 'o exame tem a escolha de idioma do enunciado');
  assert((await p.$eval('.subject-bar .name', (e) => e.textContent)).includes('subject.en.txt'), 'o exame não mostra o enunciado original');
});

await test('aprender: os passos carregam e o último leva ao próximo exercício', async (newPage) => {
  const p = await newPage();
  await open(p, '#aprender/ft_swap');
  await p.waitForSelector('.step h2');
  while (await p.$('#next')) await p.click('#next');
  assert(await p.isVisible('#next-exercise'), 'sem botão de próximo exercício');
  await p.click('#next-exercise');
  await p.waitForTimeout(300);
  assert((await p.evaluate(() => location.hash)).startsWith('#aprender/'), 'não mudou de exercício');
  assert(!(await p.$('#ex-timer')), 'há cronómetro no modo aprender');
});

await test('aprender: o teste rápido no fim corrige as respostas e explica', async (newPage) => {
  const p = await newPage();
  await open(p, '#aprender/do_op');
  await p.waitForSelector('.step h2');
  while (await p.$('#next')) await p.click('#next');
  await p.waitForSelector('.step.quiz');
  assert((await p.$$('.quiz-q')).length === 2, 'o teste não tem 2 perguntas');
  // first question: a wrong answer; second: the right one (data-o="0" is the right one in the data)
  await p.click('.quiz-q[data-q="0"] .quiz-opt:not([data-o="0"])');
  assert(await p.isVisible('.quiz-q[data-q="0"] .quiz-opt.wrong'), 'a resposta errada não foi marcada');
  assert(await p.isVisible('.quiz-q[data-q="0"] .quiz-opt.right'), 'a resposta certa não foi mostrada');
  assert(await p.isVisible('.quiz-q[data-q="0"] .quiz-why.wrong'), 'sem explicação');
  await p.click('.quiz-q[data-q="1"] .quiz-opt[data-o="0"]');
  assert((await p.textContent('.quiz-result')).includes('1 de 2'), 'resultado errado');
  await p.click('.lang button[data-lang="en"]');
  await p.waitForTimeout(200);
  assert((await p.textContent('.quiz-result')).includes('1 of 2'), 'as respostas perderam-se ao mudar de idioma');
  await p.click('#quiz-again');
  assert(!(await p.$('.quiz-opt:disabled')), 'repetir não limpou as respostas');
  assert(await p.isVisible('#next-exercise'), 'sem botão de próximo exercício no teste');
});

await test('inglês: interface e passos mudam de idioma', async (newPage) => {
  const p = await newPage();
  await open(p, '#aprender/ft_itoa');
  await p.waitForSelector('.step h2');
  await p.click('.lang button[data-lang="en"]');
  await p.waitForTimeout(300);
  assert((await p.textContent('.step h2')) === 'The idea', 'passo não está em inglês');
});

await test('enunciados: no computador o texto é igual ao original (58)', async (newPage) => {
  const p = await newPage();
  for (const e of exercises) {
    await p.goto(`${URL}#treino/${e.id}`);
    await p.waitForTimeout(30);
    // innerText puts a line break before the block that draws the ---- rule; the text has none
    const text = await p.$eval('pre.subject', (el) => el.innerText.replace(/\n(\n?)(-{10,})\n/g, '\n$2\n'));
    assert([e.original, e.originalPt].some((o) => o?.trimEnd() === text.trimEnd()), `${e.id}: o texto mudou`);
  }
});

await test('erros de compilação aparecem na linha certa do editor', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  await compilerReady(p);
  await setCode(p, 'int\tmain(void)\n{\n\tfoo();\n\treturn (0)\n}\n');
  await grade(p);
  const marks = await p.$$eval('.cm-lintRange-error', (els) => els.map((e) => e.textContent));
  assert(JSON.stringify(marks) === '["foo",")"]', `marcas: ${JSON.stringify(marks)}`);
  await p.hover('.cm-lintRange-error >> nth=0');
  await p.waitForSelector('.cm-diagnostic', { timeout: 5000 });
  assert((await p.textContent('.cm-diagnostic')).includes("undeclared function 'foo'"), 'a mensagem não aparece');
});

await test('erros de compilação: corrigir noutra linha tira a marca, sem a mudar de sítio', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/rot_13');
  await compilerReady(p);
  await setCode(p, '#include <unistd.h>\n\nint\tmain(int argc, char **argv)\n{\n\twhile (argv[1][i])\n\t{\n\t\tc = argv[1][i];\n\t\twrite(1, &c, 1);\n\t}\n\twrite(1, "\\n", 1);\n}\n');
  await grade(p);
  const lines = async (sel) => p.$$eval(sel, (els) => els.map((e) => e.closest('.cm-line').textContent.trim()));
  const before = await lines('.cm-lintRange-error');
  assert(before.some((l) => l.startsWith('while')) && before.some((l) => l.startsWith('c =')), `marcas: ${JSON.stringify(before)}`);
  // declare i and c at the top of main: the lines with the marks are not touched
  await p.click('.cm-line >> nth=3');
  await p.keyboard.press('End');
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('int\ti;');
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('char\tc;');
  // the marks still there sit on their own line while the check runs
  const during = await lines('.cm-lintRange-error');
  assert(during.every((l) => /i\]|c =|c, 1|argc/.test(l)), `marcas fora do sítio: ${JSON.stringify(during)}`);
  // after a pause the code is checked again: the "undeclared" marks go; what is left is
  // argc (unused) and i on the while line (used before it gets a value), both errors with -Werror
  await p.waitForFunction(() => ![...document.querySelectorAll('.cm-lintRange-error')].some((e) => e.textContent === 'c'), null, { timeout: 15000 });
  const after = await p.$$eval('.cm-lintRange-error', (els) => els.map((e) => `${e.textContent}@${e.closest('.cm-line').textContent.trim()}`));
  assert(JSON.stringify(after) === '["argc@int\\tmain(int argc, char **argv)","i@while (argv[1][i])"]', `marcas: ${JSON.stringify(after)}`);
});

await test('página inicial: a atividade conta os dias seguidos e desenha o mapa', async (newPage) => {
  const p = await newPage({ viewport: { width: 1300, height: 900 } });
  await p.addInitScript(() => {
    const key = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const act = {};
    for (const i of [0, 1, 2, 5]) act[key(Date.now() - i * 86_400_000)] = [4, 1];
    localStorage.activity = JSON.stringify(act);
  });
  await open(p, '');
  const value = (await p.textContent('.act-stats .stat .value')).trim();
  assert(value.startsWith('3'), `dias seguidos: ${value}`);
  assert((await p.$$('.heat i')).length > 300, 'o mapa não tem as semanas todas');
  assert((await p.$$('.heat i.l4')).length === 4, 'os 4 dias com prática não estão marcados');
});

await test('grademe indenta o código antes de corrigir', async (newPage) => {
  const p = await newPage();
  await open(p, '#treino/first_word');
  await compilerReady(p);
  const messy = FIRST_WORD.split('\n').map((l, i) => (i % 2 ? '   ' : '') + l.trimStart()).join('\n');
  await setCode(p, messy);
  await p.keyboard.press('Control+Enter');
  await p.waitForFunction(() => /SUCCESS|FAILURE/.test(document.querySelector('.xterm-rows').textContent), null, { timeout: 60_000 });
  assert((await terminal(p)).includes('SUCCESS'), 'o grademe não passou');
  const code = await p.evaluate(() => JSON.parse(localStorage['code:first_word'] ?? 'null'));
  const want = FIRST_WORD.replace(/^( {4})+/gm, (m) => '\t'.repeat(m.length / 4));
  assert(code === want, `código depois do grademe:\n${code}`);
  // a missing ) must not push the lines below to the right: the code is left as written
  const broken = want.replace(/\)\n/, '\n');
  await setCode(p, broken);
  await p.keyboard.press('Control+Enter');
  await p.waitForFunction(() => (document.querySelector('.xterm-rows').textContent.match(/FAILURE/g) || []).length >= 1, null, { timeout: 60_000 });
  await p.waitForTimeout(300);
  const after = await p.evaluate(() => JSON.parse(localStorage['code:first_word'] ?? 'null'));
  assert(after === broken, `com um ) em falta, o grademe mexeu na indentação:\n${after}`);
});

await test('telemóvel: Enter indenta e a barra de teclas escreve no editor', async (newPage) => {
  const p = await newPage({ ...devices['iPhone 13'] });
  await open(p, '#treino/ft_swap');
  await p.tap('.cm-content');
  await p.keyboard.press('Control+A'); await p.keyboard.press('Delete');
  await p.keyboard.insertText('void f(void)'); await p.keyboard.press('Enter');
  await p.tap('#keybar [data-k="{"]'); await p.keyboard.press('Enter');
  await p.keyboard.insertText('if (1)'); await p.keyboard.press('Enter');
  await p.keyboard.insertText('return'); await p.tap('#keybar [data-k=";"]'); await p.keyboard.press('Enter');
  // a { typed under a while lines up with it (Norm), even after Enter indented the line for the body
  await p.keyboard.insertText('while (1)'); await p.keyboard.press('Enter');
  await p.tap('#keybar [data-k="{"]');
  await p.waitForTimeout(200);
  const code = await p.evaluate(() => JSON.parse(localStorage['code:ft_swap'] ?? 'null'));
  assert(code === 'void f(void)\n{\n\tif (1)\n\t\treturn;\n\twhile (1)\n\t{', `código: ${JSON.stringify(code)}`);
  // the header (logo, Practice/Exam, status, theme, PT/EN) fits on one row
  const tops = await p.$$eval('header.top > .brand, header.top > .top-right', (els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  assert(Math.abs(tops[0] - tops[1]) < 20, `o cabeçalho partiu em duas linhas: ${tops}`);
});

await test('definições: letra, tema do terminal e ajudas ficam guardados', async (newPage) => {
  const p = await newPage({ viewport: { width: 1400, height: 850 } });
  await open(p, '#treino/first_word');
  await p.click('#settings');
  await p.waitForSelector('#settings-dialog[open]');
  await p.fill('#set-font', '16');
  await p.dispatchEvent('#set-font', 'input');
  await p.click('.set-term[data-term="exam"]');
  await p.click('.set-term[data-editor="paper"]');
  await p.click('.set-switch[data-key="format"]');
  await p.click('.set-switch[data-key="keybar"]');
  await p.click('#settings-close');
  await p.reload();
  await p.waitForSelector('.cm-content');
  const fs = await p.$eval('.cm-scroller', (e) => getComputedStyle(e).fontSize);
  assert(fs === '16.5px', `letra do editor: ${fs}`);
  const bg = await p.$eval('.term-wrap', (e) => getComputedStyle(e).backgroundColor);
  assert(bg === 'rgb(0, 0, 0)', `fundo do terminal: ${bg}`);
  const ebg = await p.$eval('.cm-editor', (e) => getComputedStyle(e).backgroundColor);
  assert(ebg === 'rgb(246, 241, 231)', `fundo do editor: ${ebg}`);
  assert(await p.evaluate(() => document.body.classList.contains('no-keybar')), 'a barra de teclas não foi desligada');
  // without "indent on grademe", grademe leaves the code as it is
  await setCode(p, 'int\tmain(void)\n{\n  return (0);\n}\n');
  await p.keyboard.press('Control+Enter');
  await p.waitForTimeout(300);
  const code = await p.evaluate(() => JSON.parse(localStorage['code:first_word']));
  assert(code.includes('\n  return (0);'), `o código foi indentado: ${JSON.stringify(code)}`);
  await p.click('#settings');
  await p.click('#set-reset');
  assert(await p.evaluate(() => localStorage.settings === '{}'), 'repor tudo não limpou as definições');
});

await test('computador: a lista de exercícios procura e escolhe com o teclado', async (newPage) => {
  const p = await newPage({ viewport: { width: 1400, height: 850 } });
  await open(p, '#treino/first_word');
  await p.click('#ex-btn');
  const items = () => p.$$eval('#ex-list .ex-item', (els) => els.map((e) => e.dataset.id));
  assert((await items()).length === 58, `a lista tem ${(await items()).length} exercícios`);
  await p.keyboard.type('capital');
  assert(JSON.stringify(await items()) === '["rstr_capitalizer","str_capitalizer"]', `pesquisa: ${await items()}`);
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
  assert((await p.evaluate(() => location.hash)) === '#treino/str_capitalizer', `escolheu ${await p.evaluate(() => location.hash)}`);
  assert(await p.evaluate(() => document.querySelector('#ex-pop').hidden), 'a lista não fechou');
});

await test('computador: as barras mudam o tamanho das partes e ficam guardadas', async (newPage) => {
  const p = await newPage({ viewport: { width: 1500, height: 900 } });
  await open(p, '#treino/inter');
  const size = () => p.evaluate(() => [document.querySelector('#side').getBoundingClientRect().width, document.querySelector('.term-wrap').getBoundingClientRect().height].map(Math.round));
  const drag = async (sel, x, y) => {
    const g = await p.locator(sel).boundingBox();
    await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down();
    await p.mouse.move(x, y, { steps: 4 }); await p.mouse.up();
  };
  const [side0, term0] = await size();
  await drag('#gutter-side', 450, 400);
  await drag('#gutter-term', 1000, 350);
  assert(JSON.stringify(await size()) === '[450,550]', `depois de arrastar: ${await size()}`);
  await p.reload(); await p.waitForTimeout(500);
  assert(JSON.stringify(await size()) === '[450,550]', `depois de recarregar: ${await size()}`);
  await p.locator('#gutter-side').dblclick(); await p.locator('#gutter-term').dblclick();
  assert(JSON.stringify(await size()) === JSON.stringify([side0, term0]), `o duplo clique não repôs: ${await size()}`);
});

await test('trilha: uma lição verifica o desafio e marca-o como feito', async (newPage) => {
  const p = await newPage({ viewport: { width: 1400, height: 900 } });
  await open(p, '#trilha');
  const n = await p.$$eval('.stop.lesson, .stop.test:not(.exam)', (els) => els.length);
  assert(n === LESSON_ORDER.length, `a trilha mostra ${n} lições`);
  assert((await p.$$('.stop.exam:not(.final-exam)')).length === 8 && (await p.$$('.stop.final-exam')).length === 1, 'falta um mini-exame por unidade');
  assert(await p.$eval('.stop.goal .rate', (e) => e.title.startsWith('Dificuldade')), 'falta a dificuldade nos exercícios');
  await p.click('.hero-buttons a.primary');
  await p.waitForSelector('.trail-editor .cm-content');
  assert((await p.evaluate(() => location.hash)) === `#trilha/${LESSON_ORDER[0]}`, 'começar a trilha não abriu a primeira lição');
  await compilerReady(p);
  // a wrong answer: says which test failed and what was expected
  const code = async (c) => {
    await p.click('.trail-editor .cm-content');
    await p.keyboard.press('Control+A');
    await p.keyboard.press('Delete');
    await p.keyboard.insertText(c);
  };
  await code(LESSONS.putchar.solution.replace('write(1, &c, 1);', 'write(1, &c, 1);\n\twrite(1, &c, 1);'));
  await p.click('#trail-check');
  await p.waitForSelector('.verdict', { timeout: 120_000 });
  assert(await p.$eval('.verdict', (e) => e.classList.contains('ko')), 'a resposta errada passou');
  assert(await p.$$eval('.tests li.ko .cmp', (els) => els.length) > 0, 'não mostra o esperado e o obtido');
  await code(LESSONS.putchar.solution);
  await p.keyboard.press('Control+Enter');
  await p.waitForSelector('.verdict.ok', { timeout: 60_000 });
  assert(await p.evaluate(() => !!localStorage['trail:putchar']), 'a lição não ficou feita');
  await open(p, '#trilha');
  assert(await p.$eval('.stop.lesson', (e) => e.classList.contains('done')), 'a lição não aparece feita na trilha');
});

await test('trilha: vai por ordem e os exercícios só contam feitos a partir da trilha', async (newPage) => {
  const p = await newPage({ viewport: { width: 1400, height: 900 } });
  await open(p, '#trilha');
  assert(!(await p.$eval('.stop', (e) => e.classList.contains('locked'))), 'a primeira paragem está trancada');
  assert((await p.$$('.stop.locked')).length > 50, 'as paragens seguintes não estão trancadas');
  await open(p, '#trilha/argv');
  assert(await p.isVisible('.trail-locked'), 'uma lição mais à frente não está trancada');
  // everything before first_word done, and first_word passed only in practice
  await p.evaluate(() => {
    for (const id of ['putchar', 'argv', 'walk', 'writelen', 'skip', 'word']) localStorage.setItem(`trail:${id}`, '1');
    for (const ex of ['ft_putstr', 'ft_strlen']) localStorage.setItem(`trailex:${ex}`, '1');
    localStorage.setItem('done:first_word', 'true');
  });
  await open(p, '#trilha');
  const goal = '.stop.goal:has(code:text-is("first_word"))';
  assert(await p.$eval(goal, (e) => e.classList.contains('next') && !e.classList.contains('done')), 'o first_word do treino conta na trilha');
  await p.click(`${goal} a`);
  await p.waitForSelector('.cm-content');
  assert((await p.evaluate(() => location.hash)) === '#treino/first_word', 'o exercício não abriu no treino');
  await compilerReady(p);
  await setCode(p, FIRST_WORD);
  const out = await grade(p);
  assert(/Feito na trilha/.test(out), `sem a mensagem da trilha:\n${out}`);
  await open(p, '#trilha');
  assert(await p.$eval(goal, (e) => e.classList.contains('done')), 'o exercício não ficou feito na trilha');
});

await test('trilha: o mini-exame começa com o código limpo, não com o da prática', async (newPage) => {
  const p = await newPage();
  await p.evaluate(() => {
    localStorage.setItem('code:ft_putstr', JSON.stringify('/* resolvido na prática */'));
    localStorage.setItem('trun', JSON.stringify({ unit: 'basics', ids: ['ft_putstr', 'ft_strcpy'], start: Date.now(), ms: 40 * 60000, passed: [] }));
  });
  await open(p, '#treino/ft_putstr');
  await p.waitForSelector('.cm-content');
  const text = await p.$eval('.cm-content', (e) => e.innerText);
  assert(!text.includes('resolvido'), 'o mini-exame abriu com o código da prática');
  await p.click('.cm-content');
  await p.keyboard.insertText('// rascunho do exame');
  await p.waitForTimeout(200);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('code:ft_putstr')));
  assert(saved === '/* resolvido na prática */', 'o rascunho do exame apagou o código da prática');
});

await test('trilha: um exercício já feito no treino abre limpo na trilha', async (newPage) => {
  const p = await newPage();
  await p.evaluate(() => {
    localStorage.setItem('code:ft_strlen', JSON.stringify('/* resolvido no treino */'));
    localStorage.setItem('done:ft_strlen', 'true');
  });
  await open(p, '#trilha-ex/ft_strlen');
  await p.waitForSelector('#editor .cm-content');
  assert(!(await p.$eval('#editor .cm-content', (e) => e.innerText)).includes('resolvido'), 'a trilha abriu com o código do treino');
  assert(!(await p.$('.ex-title .badge.ok')), 'a trilha diz «concluído» por causa do treino');
  assert(!(await p.$('.fold.solution')), 'a trilha mostra a solução sem o exercício estar feito lá');
  await p.click('.sw[data-app="train"]');
  await p.waitForTimeout(300);
  assert((await p.$eval('#editor .cm-content', (e) => e.innerText)).includes('resolvido'), 'o separador Treino não voltou ao código do treino');
});

await test('telemóvel: testes e lista fechados, botão para o código; lição sem mexer não conta', async (newPage) => {
  const p = await newPage({ ...devices['iPhone 13'] });
  await open(p, '#treino/ft_strlen');
  assert((await p.$$eval('.practice details.card-mini', (els) => els.filter((e) => e.open).length)) === 0, 'os cartões não começam fechados no telemóvel');
  await p.click('.jump-code');
  await p.waitForTimeout(900);
  const top = await p.$eval('#file-tab', (e) => e.getBoundingClientRect().top);
  assert(top >= 0 && top < 100, `«Ir para o código» não levou ao editor (topo em ${top}px)`);
  await open(p, `#trilha/${LESSON_ORDER[0]}`);
  await p.click('#trail-check');
  await p.waitForSelector('.verdict.idle');
  assert(!(await p.evaluate((id) => localStorage.getItem(`tfail:${id}`), LESSON_ORDER[0])), 'verificar sem mexer contou como tentativa falhada');
  assert(!(await p.$('.trail-result details')), 'verificar sem mexer deu uma dica');
});

await test('telemóvel: o terminal tem 80 colunas e anda para o lado atrás do cursor', async (newPage) => {
  const p = await newPage({ ...devices['iPhone 13'] });
  await open(p, '#treino/ft_strlen');
  const box = () => p.$eval('.term-scroll', (e) => ({ sw: e.scrollWidth, cw: e.clientWidth, sl: e.scrollLeft }));
  const b0 = await box();
  assert(b0.sw > b0.cw * 1.4, `o terminal não é mais largo que o ecrã (${b0.sw} / ${b0.cw})`);
  await p.click('#terminal');
  await p.keyboard.type('echo 1234567890123456789012345678901234567890 fim');
  await p.waitForTimeout(200);
  assert((await box()).sl > 0, 'o terminal não seguiu o cursor para a direita');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  assert((await box()).sl === 0, 'depois do Enter o terminal não voltou ao início da linha');
  // the editor: a long line scrolls sideways with room left after the cursor
  await p.tap('#editor .cm-content');
  await p.keyboard.press('Control+End');
  await p.keyboard.press('Enter');
  await p.keyboard.type("if ((c >= 'a' && c <= 'y') || (c >= 'A' && c <= 'Y'))");
  await p.waitForTimeout(300);
  const [x, w] = await p.evaluate(() => [document.querySelector('#editor .cm-cursor').getBoundingClientRect().left, innerWidth]);
  assert(x < w - 40, `no editor o cursor ficou encostado à borda (${Math.round(x)} de ${w}px)`);
});

await test('telemóvel: nada sai do ecrã', async (newPage) => {
  const p = await newPage({ ...devices['iPhone 13'] });
  for (const hash of ['', '#treino/inter', '#aprender/flood_fill', '#exame', '#trilha', '#trilha/cp1a']) {
    await open(p, hash);
    const [sw, w] = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert(sw <= w, `${hash || 'início'}: a página tem ${sw}px num ecrã de ${w}px`);
  }
});

await browser.close();
server.kill();
console.log(failed ? `\n${failed} teste(s) falharam` : '\ntodos os testes passaram');
process.exit(failed ? 1 : 0);
