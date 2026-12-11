import './style.css';
import '@xterm/xterm/css/xterm.css';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { vim } from '@replit/codemirror-vim';

import { exercises, byId, LEVELS } from './exercises/index.js';
import { Shell } from './shell.js';
import { onCompilerProgress, warmUp } from './toolchain.js';
import { Exam, EXAM_MS, PENALTY_MIN, POINTS, formatClock, formatDuration } from './exam.js';

const $ = (s) => document.querySelector(s);
const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const ANSI = { dim: '\x1b[2m', bold: '\x1b[1m', green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', cyan: '\x1b[36m', reset: '\x1b[0m' };

// ---------- state ----------
let app = store.get('app', 'train'); // 'train' | 'exam'
let trainEx = byId[store.get('current', 'first_word')] || exercises[0];
let sideMode = 'subject'; // training side panel: 'subject' | 'learn'
let step = 0;
const exam = new Exam();

// Placeholder shown in exam mode before an exam starts or after it ends.
const LOBBY = { id: 'exame', file: 'nada.c', kind: 'program', tests: [], lobby: true };

function currentExercise() {
  if (app === 'train') return trainEx;
  return exam.running ? byId[exam.current.id] : LOBBY;
}

const workspaces = new Map(); // `${app}:${id}` -> Map(name -> {data, exec})
const codeKey = (ex) => `${app === 'exam' ? 'examcode' : 'code'}:${ex.id}`;

function workspaceFor(ex) {
  const key = `${app}:${ex.id}`;
  if (!workspaces.has(key)) {
    const files = new Map();
    if (!ex.lobby) {
      const initial = app === 'exam' ? '' : ex.starter;
      files.set(ex.file, { data: store.get(codeKey(ex), initial), exec: false });
      if (ex.kind === 'function') files.set('main.c', { data: ex.testMain, exec: false });
      for (const [name, data] of Object.entries(ex.extraFiles ?? {})) files.set(name, { data, exec: false });
    }
    workspaces.set(key, files);
  }
  return workspaces.get(key);
}

// ---------- editor ----------
const vimMode = new Compartment();
const readOnly = new Compartment();
let vimOn = store.get('vim', false);
let loading = false;
const editor = new EditorView({
  parent: $('#editor'),
  state: EditorState.create({
    doc: '',
    extensions: [
      vimMode.of(vimOn ? vim() : []),
      readOnly.of([]),
      basicSetup,
      keymap.of([indentWithTab]),
      cpp(),
      oneDark,
      EditorState.tabSize.of(4),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged || loading) return;
        const ex = currentExercise();
        if (ex.lobby) return;
        const code = u.state.doc.toString();
        workspaceFor(ex).get(ex.file).data = code;
        store.set(codeKey(ex), code);
      }),
    ],
  }),
});

function loadEditor(text, locked) {
  loading = true;
  editor.dispatch({
    changes: { from: 0, to: editor.state.doc.length, insert: text },
    effects: readOnly.reconfigure(locked ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : []),
  });
  loading = false;
}

$('#vim').onclick = () => {
  vimOn = !vimOn;
  store.set('vim', vimOn);
  editor.dispatch({ effects: vimMode.reconfigure(vimOn ? vim() : []) });
  updateVimButton();
  editor.focus();
};
function updateVimButton() {
  $('#vim').textContent = `vim: ${vimOn ? 'on' : 'off'}`;
  $('#vim').classList.toggle('on', vimOn);
}
updateVimButton();

$('#reset').onclick = () => {
  if (!confirm('Repor o código inicial? Perdes o que escreveste neste exercício.')) return;
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: trainEx.starter } });
};

// ---------- terminal ----------
const term = new Terminal({
  convertEol: true,
  cursorBlink: true,
  fontFamily: getComputedStyle(document.body).getPropertyValue('--mono'),
  fontSize: 13,
  fontWeight: 'normal',
  theme: { background: '#0b0d10', foreground: '#d7dce4', cursor: '#00babc' },
});
const fit = new FitAddon();
term.loadAddon(fit);
term.open($('#terminal'));
new ResizeObserver(() => fit.fit()).observe($('.term-wrap'));
fit.fit();

const shell = new Shell(term, {
  workspace: () => {
    const ex = currentExercise();
    return { files: workspaceFor(ex), exercise: ex };
  },
  strict: () => app === 'exam',
  canGrade: () => {
    if (app === 'train') return null;
    checkClock();
    if (!exam.state) return 'Ainda não começaste o exame: carrega em "Começar exame" no painel da esquerda.';
    if (exam.finished) return 'O exame terminou. Vê o relatório no painel da esquerda.';
    return null;
  },
  onGrade: (ex, ok) => (app === 'exam' ? examGraded(ok) : trainingGraded(ex, ok)),
});

$('#grade').onclick = () => { shell.typeAndRun('grademe'); term.focus(); };

/** Print a line above the prompt when the shell is idle (e.g. from a timer or a button). */
function announce(text) {
  if (shell.busy) { shell.println(text); return; }
  term.write(`\r\x1b[K${text}\n`);
  shell.prompt();
}

// ---------- training ----------
function trainingGraded(ex, ok) {
  if (ok) { store.set(`done:${ex.id}`, true); renderSelect(); }
}

function renderSelect() {
  const sel = $('#exercise');
  sel.innerHTML = '';
  for (const level of LEVELS) {
    const group = document.createElement('optgroup');
    group.label = `Nível ${level}`;
    for (const ex of exercises.filter((e) => e.level === level)) {
      const o = document.createElement('option');
      o.value = ex.id;
      o.textContent = `${store.get(`done:${ex.id}`) ? '✓ ' : ''}${ex.id}`;
      group.append(o);
    }
    sel.append(group);
  }
  sel.value = trainEx.id;
}

$('#exercise').onchange = (e) => {
  trainEx = byId[e.target.value];
  store.set('current', trainEx.id);
  step = 0;
  syncHash();
  openCurrent();
  announce(`${ANSI.dim}exercício: ${trainEx.id}${ANSI.reset}`);
};

document.querySelectorAll('.tab').forEach((t) => {
  t.onclick = () => {
    setSideMode(t.dataset.mode);
    syncHash();
    renderSide();
  };
});

const escapeHtml = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The original subject (as in the exam) with the Portuguese summary folded below it. */
function subjectHtml(ex) {
  if (!ex.original) return ex.subject;
  return `<pre class="subject">${escapeHtml(ex.original)}</pre>
    <details class="summary"><summary>Resumo em português</summary>${ex.subject}</details>`;
}

const meta = (ex) => `<div class="meta">Nível ${ex.level} · ficheiro <code>${ex.file}</code> · funções permitidas: <code>${ex.allowed}</code></div>`;

function renderTrainingSide(side) {
  const ex = trainEx;
  if (sideMode === 'subject') {
    side.innerHTML = `<h1>${ex.id}</h1>${meta(ex)}${subjectHtml(ex)}`;
    return;
  }
  const s = ex.steps[step];
  side.innerHTML = `
    <h1>${ex.id}</h1>${meta(ex)}
    <div class="steps-nav">${ex.steps.map((_, i) => `<span class="dot ${i <= step ? 'on' : ''}"></span>`).join('')}</div>
    <div class="step">
      <h2>Passo ${step + 1} de ${ex.steps.length} — ${s.title}</h2>
      ${s.body}
    </div>
    <div class="step-buttons">
      <button class="btn" id="prev" ${step === 0 ? 'disabled' : ''}>← anterior</button>
      <button class="btn primary" id="next" ${step === ex.steps.length - 1 ? 'disabled' : ''}>próximo passo →</button>
    </div>`;
  $('#prev').onclick = () => { step--; renderSide(); };
  $('#next').onclick = () => { step++; renderSide(); };
}

// ---------- exam ----------
function examGraded(ok) {
  if (ok) {
    const next = exam.pass();
    shell.println(`${ANSI.green}+${POINTS} pontos${ANSI.reset} (total: ${exam.state.points})`);
    if (next) {
      const ex = byId[next];
      shell.println(`${ANSI.bold}Nível ${ex.level}:${ANSI.reset} o teu novo exercício é ${ANSI.cyan}${ex.id}${ANSI.reset}. O enunciado está à esquerda.`);
    } else {
      shell.println(`${ANSI.green}${ANSI.bold}Completaste os ${LEVELS.length} níveis! Exame terminado.${ANSI.reset}`);
    }
    openCurrent();
  } else {
    const min = exam.fail();
    shell.println(`${ANSI.yellow}Penalização: −${min} min no cronómetro.${ANSI.reset} Continuas no mesmo exercício.`);
    flash(`−${min} min`);
    if (exam.finished) {
      shell.println(`${ANSI.red}${ANSI.bold}Tempo esgotado. Exame terminado.${ANSI.reset}`);
      openCurrent();
    }
  }
  renderExamBar();
}

function checkClock() {
  if (exam.running && exam.remaining() <= 0) {
    exam.finish('time');
    if (app === 'exam') {
      announce(`${ANSI.red}${ANSI.bold}Tempo esgotado. Exame terminado.${ANSI.reset}`);
      openCurrent();
    }
  }
}

let flashText = null;
function flash(text) {
  flashText = text;
  renderExamBar();
  setTimeout(() => { flashText = null; renderExamBar(); }, 3000);
}

function renderExamBar() {
  const bar = $('#exam-bar');
  const ms = exam.remaining();
  if (!exam.state) {
    bar.innerHTML = `<span class="clock">${formatClock(EXAM_MS)}</span><span class="pill">pronto a começar</span>`;
    return;
  }
  const cur = exam.current;
  const pills = [
    `<span class="clock ${ms < 15 * 60_000 ? 'low' : ''}">${formatClock(ms)}</span>`,
    `<span class="pill">nível <b>${exam.finished ? '—' : `${cur.level}/${LEVELS.length}`}</b></span>`,
    `<span class="pill"><b>${exam.state.points}</b> pontos</span>`,
  ];
  if (exam.running) {
    pills.push(`<span class="pill">falhas neste exercício: <b>${cur.fails}</b></span>`);
    if (flashText) pills.push(`<span class="flash">${flashText}</span>`);
    pills.push(`<button class="btn" id="quit">terminar</button>`);
  } else {
    pills.push(`<span class="pill">exame terminado</span>`);
  }
  bar.innerHTML = pills.join('');
  const quit = $('#quit');
  if (quit) quit.onclick = () => {
    if (!confirm('Terminar o exame agora? Ficas com os pontos que já tens.')) return;
    exam.finish('quit');
    announce(`${ANSI.yellow}Exame terminado por ti.${ANSI.reset}`);
    openCurrent();
  };
}

function renderExamSide(side) {
  if (!exam.state) {
    side.innerHTML = `
      <h1>Modo exame</h1>
      <div class="card">
        <h2>Regras</h2>
        <ul>
          <li>Tens <b>3 horas</b>.</li>
          <li>Recebes um exercício aleatório do nível 1. Escreves a solução no editor e corres <code>grademe</code>.</li>
          <li>Se passar: <b>+${POINTS} pontos</b> e passas ao nível seguinte (${LEVELS.length} níveis, ${POINTS * LEVELS.length} pontos no total).</li>
          <li>Se falhar: continuas no mesmo exercício e perdes tempo no cronómetro:
            −${PENALTY_MIN.slice(0, -1).join(', −')} e depois −${PENALTY_MIN.at(-1)} min por cada falha seguinte.</li>
          <li>O <code>grademe</code> só diz SUCCESS ou FAILURE; não mostra os testes.</li>
          <li>Não há passos nem soluções. O editor começa vazio.</li>
        </ul>
        <button class="btn primary big-btn" id="start">Começar exame</button>
      </div>
      <p class="meta">O exame fica guardado no browser: se fechares a página, continua onde estava (e o tempo continua a contar).</p>`;
    $('#start').onclick = startExam;
    return;
  }
  if (exam.running) {
    const ex = byId[exam.current.id];
    side.innerHTML = `<h1>${ex.id}</h1>${meta(ex)}${subjectHtml(ex)}`;
    return;
  }
  side.innerHTML = renderReport();
  $('#again').onclick = () => {
    exam.clear();
    for (const k of [...workspaces.keys()]) if (k.startsWith('exam:')) workspaces.delete(k);
    openCurrent();
  };
}

function renderReport() {
  const st = exam.state;
  const reason = { done: `Completaste os ${LEVELS.length} níveis.`, time: 'O tempo acabou.', quit: 'Terminaste o exame antes do tempo.' }[st.finished.reason];
  const used = st.finished.at - st.startedAt;
  const rows = st.log.map((e) => {
    const end = e.passedAt ?? st.finished.at;
    return `<tr>
      <td>${e.level}</td><td><code>${e.id}</code></td>
      <td>${e.passedAt ? '<span class="ok">✓ passou</span>' : '<span class="ko">✗ por acabar</span>'}</td>
      <td>${e.fails}</td><td>${e.penaltyMs ? `−${formatDuration(e.penaltyMs)}` : '—'}</td>
      <td>${formatDuration(end - e.startedAt)}</td></tr>`;
  }).join('');
  return `
    <h1>Relatório do exame</h1>
    <div class="card">
      <div class="score">${st.points} / ${POINTS * LEVELS.length}</div>
      <p>${reason} Tempo usado: ${formatDuration(used)}, penalizações: ${formatDuration(st.penaltyMs)}.</p>
      <div class="table-wrap"><table class="report">
        <tr><th>Nível</th><th>Exercício</th><th>Resultado</th><th>Falhas</th><th>Penaliz.</th><th>Tempo</th></tr>
        ${rows}
      </table></div>
    </div>
    <p class="meta">Para perceberes um exercício que falhaste, abre-o no modo <b>Treino</b>: aí o grademe mostra o teste que falhou e há passos.</p>
    <button class="btn primary big-btn" id="again">Novo exame</button>`;
}

function startExam() {
  exam.clear();
  for (const k of [...workspaces.keys()]) if (k.startsWith('exam:')) workspaces.delete(k);
  exam.start();
  const ex = byId[exam.current.id];
  openCurrent();
  announce(`${ANSI.bold}Exame começou.${ANSI.reset} Nível 1: o teu exercício é ${ANSI.cyan}${ex.id}${ANSI.reset}. Boa sorte!`);
  editor.focus();
}

// ---------- layout ----------
function renderSide() {
  const side = $('#side');
  if (app === 'train') renderTrainingSide(side);
  else renderExamSide(side);
}

function openCurrent() {
  const ex = currentExercise();
  if (ex.lobby) {
    $('#filename').textContent = '';
    const msg = exam.finished ? '// O exame terminou. Vê o relatório à esquerda.\n' : '// Começa o exame no painel da esquerda.\n';
    loadEditor(msg, true);
  } else {
    $('#filename').textContent = `~/rendu/${ex.id}/${ex.file}`;
    loadEditor(workspaceFor(ex).get(ex.file).data, false);
  }
  renderSelect();
  renderSide();
  renderExamBar();
}

function setApp(next) {
  if (shell.busy) return;
  app = next;
  store.set('app', app);
  document.body.classList.toggle('exam', app === 'exam');
  document.querySelectorAll('.sw').forEach((b) => b.classList.toggle('active', b.dataset.app === app));
  openCurrent();
}

document.querySelectorAll('.sw').forEach((b) => {
  b.onclick = () => { location.hash = b.dataset.app === 'exam' ? 'exame' : `treino/${trainEx.id}`; };
});

// ---------- home page & routing ----------
// #            → página inicial
// #treino/<id> → treino, enunciado      #aprender/<id> → treino, passo a passo
// #exame       → modo exame
let view = null; // 'home' | 'work'

/** Keep the address bar in step with the training exercise and tab, without adding history entries. */
function syncHash() {
  history.replaceState(null, '', `#${sideMode === 'learn' ? 'aprender' : 'treino'}/${trainEx.id}`);
}

function setSideMode(mode) {
  sideMode = mode;
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x.dataset.mode === mode));
}

function route() {
  if (shell.busy) return;
  const [where, id] = location.hash.replace(/^#\/?/, '').split('/');
  const prevApp = app, prevView = view, prevEx = trainEx;
  if (where === 'treino' || where === 'aprender') {
    if (id && byId[id] && byId[id] !== trainEx) { trainEx = byId[id]; store.set('current', id); step = 0; }
    setSideMode(where === 'aprender' ? 'learn' : 'subject');
    view = 'work';
    setApp('train');
  } else if (where === 'exame') {
    view = 'work';
    setApp('exam');
  } else {
    view = 'home';
    renderHome();
  }
  document.body.classList.toggle('home-view', view === 'home');
  if (view === 'work') {
    requestAnimationFrame(() => fit.fit());
    if (prevView === 'work' && prevApp !== app) announce(`${ANSI.dim}modo: ${app === 'exam' ? 'exame' : 'treino'}${ANSI.reset}`);
    else if (app === 'train' && trainEx !== prevEx) announce(`${ANSI.dim}exercício: ${trainEx.id}${ANSI.reset}`);
  }
}
window.addEventListener('hashchange', route);

function renderHome() {
  const done = exercises.filter((e) => store.get(`done:${e.id}`)).length;
  const levels = LEVELS.map((level) => {
    const list = exercises.filter((e) => e.level === level);
    const n = list.filter((e) => store.get(`done:${e.id}`)).length;
    const chips = list.map((e) => `<a class="chip ${store.get(`done:${e.id}`) ? 'done' : ''}" href="#treino/${e.id}">${e.id}</a>`).join('');
    return `<div class="level"><div class="level-head"><h3>Nível ${level}</h3><span>${n} / ${list.length}</span></div>
      <div class="bar"><i style="width:${(100 * n) / list.length}%"></i></div><div class="chips">${chips}</div></div>`;
  }).join('');

  let examCard;
  if (exam.running) {
    examCard = `<p>Tens um exame a decorrer: nível <b>${exam.current.level}</b>, <b>${exam.state.points}</b> pontos,
      faltam <b>${formatClock(exam.remaining())}</b>.</p><a class="btn primary big-btn" href="#exame">Continuar exame</a>`;
  } else if (exam.finished) {
    examCard = `<p>Último exame: <b>${exam.state.points} / ${POINTS * LEVELS.length}</b> pontos.</p><a class="btn primary big-btn" href="#exame">Novo exame</a>`;
  } else {
    examCard = `<p>Simula o exame a sério: um exercício aleatório por nível, o grademe só diz SUCCESS ou FAILURE.</p><a class="btn primary big-btn" href="#exame">Fazer um exame</a>`;
  }

  $('#home').innerHTML = `
    <div class="home-inner">
      <section class="hero">
        <h1>Prepara o <span>Exam Rank 02</span> da 42</h1>
        <p>Os ${exercises.length} exercícios do exame, com os enunciados originais. Escreves o código no editor,
          compilas no terminal com <code>gcc</code> e corres <code>grademe</code>, tudo no browser, sem instalar nada.</p>
        <div class="hero-buttons">
          <a class="btn primary big-btn" href="#treino/${trainEx.id}">${done ? 'Continuar a treinar' : 'Começar a treinar'}</a>
          <a class="btn big-btn" href="#exame">${exam.running ? 'Continuar exame' : 'Modo exame'}</a>
        </div>
      </section>

      <section class="features">
        <a class="card feature" href="#treino/${trainEx.id}">
          <h2>Treino</h2>
          <p>Escolhe qualquer exercício. O <code>grademe</code> diz que testes falharam e mostra a diferença entre o que esperava e o que o teu programa escreveu.</p>
        </a>
        <a class="card feature" href="#aprender/${trainEx.id}">
          <h2>Aprender passo a passo</h2>
          <p>Cada exercício explicado aos poucos: a ideia, os casos difíceis e como construir a solução, sem a dar de uma vez.</p>
        </a>
        <div class="card feature">
          <h2>Modo exame</h2>
          <p>${EXAM_MS / 3_600_000} horas, ${LEVELS.length} níveis, ${POINTS} pontos por exercício. Cada falha tira tempo ao cronómetro
            (−${PENALTY_MIN.slice(0, -1).join(', −')}, depois −${PENALTY_MIN.at(-1)} min).</p>
          ${examCard}
        </div>
      </section>

      <section class="progress">
        <div class="progress-head"><h2>O teu progresso</h2><span><b>${done}</b> de ${exercises.length} exercícios passados no treino</span></div>
        ${levels}
      </section>

      <footer class="home-foot">
        O compilador (clang) corre no teu browser; o primeiro carregamento demora um pouco.
        O progresso e o código ficam guardados neste browser.
      </footer>
    </div>`;
}
$('#home').addEventListener('click', (e) => { if (e.target.closest('a')) window.scrollTo(0, 0); });

setInterval(() => {
  checkClock();
  if (view === 'work' && app === 'exam') renderExamBar();
}, 1000);

// ---------- boot ----------
const status = $('#status');
onCompilerProgress((pct) => {
  status.textContent = pct < 100 ? `a carregar o compilador… ${pct}%` : 'compilador pronto';
});
status.textContent = 'a carregar o compilador…';
warmUp().then(() => { status.textContent = 'compilador pronto'; });

route();
checkClock();
term.write('\x1b[1mExam Rank 02 — treino\x1b[0m\n');
term.write('Escreve o código no editor e usa este terminal para compilar e testar.\n');
term.write('Escreve \x1b[36mhelp\x1b[0m para ver os comandos.\n\n');
shell.prompt();
