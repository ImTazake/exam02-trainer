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
import { t, lang, setLang, onLangChange, LANGS } from './i18n.js';
import { Exam, EXAM_MS, PENALTY_MIN, POINTS, formatClock, formatDuration, examHistory } from './exam.js';

// Reference solutions (src/solutions/*.c), shown in practice mode once the exercise has passed.
const SOLUTIONS = Object.fromEntries(Object.entries(
  import.meta.glob('./solutions/*.c', { query: '?raw', import: 'default', eager: true }),
).map(([path, code]) => [path.match(/([^/]+)\.c$/)[1], code]));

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
  if (!confirm(t('confirm.reset'))) return;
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
    if (!exam.state) return t('grade.notStarted');
    if (exam.finished) return t('grade.finished');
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
  if (!ok) {
    store.set(`fails:${ex.id}`, store.get(`fails:${ex.id}`, 0) + 1);
    return;
  }
  const first = !store.get(`done:${ex.id}`);
  store.set(`done:${ex.id}`, true);
  renderSelect();
  if (first && SOLUTIONS[ex.id]) {
    shell.println(`${ANSI.cyan}${t('term.solution')}${ANSI.reset}`);
    if (sideMode === 'subject') renderSide();
  }
}

/** A random exercise of a level: ones not passed yet and ones failed often come up more. */
function pickRandom(level, avoid) {
  const pool = exercises.filter((e) => e.level === level && e.id !== avoid);
  const weight = (e) => (store.get(`done:${e.id}`) ? 1 : 3) + Math.min(store.get(`fails:${e.id}`, 0), 5);
  let r = Math.random() * pool.reduce((sum, e) => sum + weight(e), 0);
  for (const e of pool) if ((r -= weight(e)) < 0) return e.id;
  return pool.at(-1).id;
}

$('#random').onclick = () => {
  location.hash = `${sideMode === 'learn' ? 'aprender' : 'treino'}/${pickRandom(trainEx.level, trainEx.id)}`;
};

function renderSelect() {
  const sel = $('#exercise');
  sel.innerHTML = '';
  for (const level of LEVELS) {
    const group = document.createElement('optgroup');
    group.label = t('level', level);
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
  announce(`${ANSI.dim}${t('term.exercise', trainEx.id)}${ANSI.reset}`);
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
  const original = `<pre class="subject">${escapeHtml(ex.original)}</pre>`;
  // The original is in English; the Portuguese summary is only offered in Portuguese.
  if (lang !== 'pt') return original;
  return `${original}
    <details class="summary"><summary>${t('summary')}</summary>${ex.subject}</details>`;
}

function solutionHtml(ex) {
  if (!SOLUTIONS[ex.id] || !store.get(`done:${ex.id}`)) return '';
  return `<details class="solution"><summary>${t('solution.title')}</summary>
    <p class="meta">${t('solution.note')}</p><pre>${escapeHtml(SOLUTIONS[ex.id])}</pre></details>`;
}

const meta = (ex) => `<div class="meta">${t('meta', ex.level, ex.file, ex.allowed)}</div>`;

function renderTrainingSide(side) {
  const ex = trainEx;
  if (sideMode === 'subject') {
    side.innerHTML = `<h1>${ex.id}</h1>${meta(ex)}${subjectHtml(ex)}${solutionHtml(ex)}`;
    return;
  }
  const steps = lang === 'en' && ex.stepsEn ? ex.stepsEn : ex.steps;
  const s = steps[step];
  side.innerHTML = `
    <h1>${ex.id}</h1>${meta(ex)}
    <div class="steps-nav">${steps.map((_, i) => `<span class="dot ${i <= step ? 'on' : ''}"></span>`).join('')}</div>
    <div class="step">
      <h2>${t('step.of', step + 1, steps.length, s.title)}</h2>
      ${s.body}
    </div>
    <div class="step-buttons">
      <button class="btn" id="prev" ${step === 0 ? 'disabled' : ''}>${t('step.prev')}</button>
      <button class="btn primary" id="next" ${step === steps.length - 1 ? 'disabled' : ''}>${t('step.next')}</button>
    </div>`;
  $('#prev').onclick = () => { step--; renderSide(); };
  $('#next').onclick = () => { step++; renderSide(); };
}

// ---------- exam ----------
function examGraded(ok) {
  if (ok) {
    const next = exam.pass();
    shell.println(`${ANSI.green}${t('term.points', POINTS)}${ANSI.reset} ${t('term.total', exam.state.points)}`);
    if (next) {
      const ex = byId[next];
      shell.println(`${ANSI.bold}${t('term.nextEx', ex.level, `${ANSI.cyan}${ex.id}${ANSI.reset}`)}`);
    } else {
      shell.println(`${ANSI.green}${ANSI.bold}${t('term.allDone', LEVELS.length)}${ANSI.reset}`);
    }
    openCurrent();
  } else {
    const min = exam.fail();
    shell.println(`${ANSI.yellow}${t('term.penalty', min)}${ANSI.reset} ${t('term.sameEx')}`);
    flash(`−${min} min`);
    if (exam.finished) {
      shell.println(`${ANSI.red}${ANSI.bold}${t('term.timeUp')}${ANSI.reset}`);
      openCurrent();
    }
  }
  renderExamBar();
}

function checkClock() {
  if (exam.running && exam.remaining() <= 0) {
    exam.finish('time');
    if (app === 'exam') {
      announce(`${ANSI.red}${ANSI.bold}${t('term.timeUp')}${ANSI.reset}`);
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
    bar.innerHTML = `<span class="clock">${formatClock(EXAM_MS)}</span><span class="pill">${t('exam.ready')}</span>`;
    return;
  }
  const cur = exam.current;
  const pills = [
    `<span class="clock ${ms < 15 * 60_000 ? 'low' : ''}">${formatClock(ms)}</span>`,
    `<span class="pill">${t('exam.level')} <b>${exam.finished ? '—' : `${cur.level}/${LEVELS.length}`}</b></span>`,
    `<span class="pill"><b>${exam.state.points}</b> ${t('exam.points')}</span>`,
  ];
  if (exam.running) {
    pills.push(`<span class="pill">${t('exam.fails')} <b>${cur.fails}</b></span>`);
    if (flashText) pills.push(`<span class="flash">${flashText}</span>`);
    pills.push(`<button class="btn" id="quit">${t('exam.quit')}</button>`);
  } else {
    pills.push(`<span class="pill">${t('exam.over')}</span>`);
  }
  bar.innerHTML = pills.join('');
  const quit = $('#quit');
  if (quit) quit.onclick = () => {
    if (!confirm(t('confirm.quit'))) return;
    exam.finish('quit');
    announce(`${ANSI.yellow}${t('term.quit')}${ANSI.reset}`);
    openCurrent();
  };
}

function renderExamSide(side) {
  if (!exam.state) {
    side.innerHTML = `
      <h1>${t('exam.title')}</h1>
      <div class="card">
        <h2>${t('exam.rules')}</h2>
        <ul>${t('exam.rulesList', LEVELS.length, POINTS, PENALTY_MIN.slice(0, -1), PENALTY_MIN.at(-1)).map((li) => `<li>${li}</li>`).join('')}</ul>
        <button class="btn primary big-btn" id="start">${t('exam.start')}</button>
      </div>
      <p class="meta">${t('exam.saved')}</p>`;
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
  const reason = { done: t('report.done', LEVELS.length), time: t('report.time'), quit: t('report.quit') }[st.finished.reason];
  const used = st.finished.at - st.startedAt;
  const rows = st.log.map((e) => {
    const end = e.passedAt ?? st.finished.at;
    return `<tr>
      <td>${e.level}</td><td><code>${e.id}</code></td>
      <td>${e.passedAt ? `<span class="ok">${t('report.passed')}</span>` : `<span class="ko">${t('report.unfinished')}</span>`}</td>
      <td>${e.fails}</td><td>${e.penaltyMs ? `−${formatDuration(e.penaltyMs)}` : '—'}</td>
      <td>${formatDuration(end - e.startedAt)}</td></tr>`;
  }).join('');
  return `
    <h1>${t('report.title')}</h1>
    <div class="card">
      <div class="score">${st.points} / ${POINTS * LEVELS.length}</div>
      <p>${reason} ${t('report.used', formatDuration(used), formatDuration(st.penaltyMs))}</p>
      <div class="table-wrap"><table class="report">
        <tr>${t('report.cols').map((c) => `<th>${c}</th>`).join('')}</tr>
        ${rows}
      </table></div>
    </div>
    <p class="meta">${t('report.hint')}</p>
    <button class="btn primary big-btn" id="again">${t('report.again')}</button>`;
}

function startExam() {
  exam.clear();
  for (const k of [...workspaces.keys()]) if (k.startsWith('exam:')) workspaces.delete(k);
  exam.start();
  const ex = byId[exam.current.id];
  openCurrent();
  announce(`${ANSI.bold}${t('term.examStart', `${ANSI.cyan}${ex.id}${ANSI.reset}`)}${ANSI.reset}`);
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
    const msg = exam.finished ? t('editor.over') : t('editor.lobby');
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
    if (prevView === 'work' && prevApp !== app) announce(`${ANSI.dim}${t('term.mode', app === 'exam')}${ANSI.reset}`);
    else if (app === 'train' && trainEx !== prevEx) announce(`${ANSI.dim}${t('term.exercise', trainEx.id)}${ANSI.reset}`);
  }
}
window.addEventListener('hashchange', route);

function renderHome() {
  const done = exercises.filter((e) => store.get(`done:${e.id}`)).length;
  const levels = LEVELS.map((level) => {
    const list = exercises.filter((e) => e.level === level);
    const n = list.filter((e) => store.get(`done:${e.id}`)).length;
    const chips = list.map((e) => `<a class="chip ${store.get(`done:${e.id}`) ? 'done' : ''}" href="#treino/${e.id}">${e.id}</a>`).join('');
    return `<div class="level"><div class="level-head"><h3>${t('level', level)}</h3>
      <button class="link" data-pick="${level}">${t('home.pick')}</button><span class="count">${n} / ${list.length}</span></div>
      <div class="bar"><i style="width:${(100 * n) / list.length}%"></i></div><div class="chips">${chips}</div></div>`;
  }).join('');

  let examCard;
  if (exam.running) {
    examCard = `<p>${t('home.exam.running', exam.current.level, exam.state.points, formatClock(exam.remaining()))}</p>
      <a class="btn primary big-btn" href="#exame">${t('home.continueExam')}</a>`;
  } else if (exam.finished) {
    examCard = `<p>${t('home.exam.last', exam.state.points, POINTS * LEVELS.length)}</p><a class="btn primary big-btn" href="#exame">${t('report.again')}</a>`;
  } else {
    examCard = `<p>${t('home.exam.new')}</p><a class="btn primary big-btn" href="#exame">${t('home.exam.go')}</a>`;
  }

  $('#home').innerHTML = `
    <div class="home-inner">
      <section class="hero">
        <h1>${t('home.h1')}</h1>
        <p>${t('home.lead', exercises.length)}</p>
        <div class="hero-buttons">
          <a class="btn primary big-btn" href="#treino/${trainEx.id}">${t(done ? 'home.continueTrain' : 'home.startTrain')}</a>
          <a class="btn big-btn" href="#exame">${t(exam.running ? 'home.continueExam' : 'home.examMode')}</a>
        </div>
      </section>

      <section class="features">
        <a class="card feature" href="#treino/${trainEx.id}">
          <h2>${t('home.train.title')}</h2>
          <p>${t('home.train.text')}</p>
        </a>
        <a class="card feature" href="#aprender/${trainEx.id}">
          <h2>${t('home.learn.title')}</h2>
          <p>${t('home.learn.text')}</p>
        </a>
        <div class="card feature">
          <h2>${t('exam.title')}</h2>
          <p>${t('home.exam.text', EXAM_MS / 3_600_000, LEVELS.length, POINTS, PENALTY_MIN.slice(0, -1), PENALTY_MIN.at(-1))}</p>
          ${examCard}
        </div>
      </section>

      <section class="progress">
        <div class="progress-head"><h2>${t('home.progress')}</h2><span>${t('home.progressCount', done, exercises.length)}</span></div>
        ${levels}
      </section>

      ${reviewHtml()}
      ${historyHtml()}

      <section class="data">
        <h2>${t('home.data')}</h2>
        <p class="meta">${t('home.dataText')}</p>
        <div class="hero-buttons">
          <button class="btn" id="export">${t('home.export')}</button>
          <button class="btn" id="import">${t('home.import')}</button>
          <input type="file" id="import-file" accept="application/json,.json" hidden />
        </div>
      </section>

      <footer class="home-foot">${t('home.foot')}</footer>
    </div>`;
}

/** Exercises failed most often, in practice and in exams. */
function reviewHtml() {
  const fails = Object.fromEntries(exercises.map((e) => [e.id, store.get(`fails:${e.id}`, 0)]));
  for (const exam of examHistory()) for (const e of exam.log) if (fails[e.id] !== undefined) fails[e.id] += e.fails;
  const top = exercises.filter((e) => fails[e.id] > 0).sort((a, b) => fails[b.id] - fails[a.id]).slice(0, 10);
  if (!top.length) return '';
  const chips = top.map((e) => `<a class="chip ${store.get(`done:${e.id}`) ? 'done' : ''}" href="#treino/${e.id}">${e.id} <small>${t('home.fails', fails[e.id])}</small></a>`).join('');
  return `<section class="review"><h2>${t('home.review')}</h2><p class="meta">${t('home.reviewText')}</p><div class="chips">${chips}</div></section>`;
}

function historyHtml() {
  const list = examHistory();
  if (!list.length) return '';
  const date = (ms) => new Date(ms).toLocaleString(lang === 'pt' ? 'pt-PT' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  const rows = list.slice(0, 20).map((x) => `<tr>
    <td>${date(x.at)}</td><td><b>${x.points}</b> / ${POINTS * LEVELS.length}</td><td>${formatDuration(x.usedMs)}</td>
    <td>${x.log.map((e) => `<span class="${e.passed ? 'ok' : 'ko'}">${e.passed ? '✓' : '✗'} ${e.id}</span>`).join(' · ')}</td></tr>`).join('');
  const best = Math.max(...list.map((x) => x.points));
  return `<section class="history"><div class="progress-head"><h2>${t('home.history')}</h2>
    <span>${t('home.historySummary', list.length, best)}</span></div>
    <div class="table-wrap"><table class="report"><tr>${t('home.historyCols').map((c) => `<th>${c}</th>`).join('')}</tr>${rows}</table></div></section>`;
}

// ---------- export / import ----------
const OUR_KEY = /^(app|current|vim|lang|exam|examHistory)$|^(code|examcode|done|fails):/;

function exportProgress() {
  const data = {};
  for (const k of Object.keys(localStorage)) if (OUR_KEY.test(k)) data[k] = localStorage.getItem(k);
  const blob = new Blob([JSON.stringify({ app: 'exam02-trainer', version: 1, exportedAt: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `exam02-progresso-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function importProgress(file) {
  let parsed;
  try { parsed = JSON.parse(await file.text()); } catch { parsed = null; }
  if (parsed?.app !== 'exam02-trainer' || typeof parsed.data !== 'object') { alert(t('alert.importBad')); return; }
  if (!confirm(t('confirm.import'))) return;
  for (const k of Object.keys(localStorage)) if (OUR_KEY.test(k)) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(parsed.data)) if (OUR_KEY.test(k) && typeof v === 'string') localStorage.setItem(k, v);
  location.reload();
}

$('#home').addEventListener('click', (e) => {
  const pick = e.target.closest('[data-pick]');
  if (pick) location.hash = `treino/${pickRandom(Number(pick.dataset.pick))}`;
  else if (e.target.closest('#export')) exportProgress();
  else if (e.target.closest('#import')) $('#import-file').click();
});
$('#home').addEventListener('change', (e) => {
  if (e.target.id === 'import-file' && e.target.files[0]) importProgress(e.target.files[0]);
});

// ---------- language ----------
function renderStaticText() {
  $('a.brand').title = t('nav.home');
  document.querySelectorAll('.sw').forEach((b) => { b.textContent = t(b.dataset.app === 'exam' ? 'nav.exam' : 'nav.train'); });
  document.querySelectorAll('.tab').forEach((b) => { b.textContent = t(`tab.${b.dataset.mode}`); });
  $('#vim').title = t('btn.vim.title');
  $('#reset').textContent = t('btn.reset');
  $('#reset').title = t('btn.reset.title');
  $('#random').textContent = t('btn.random');
  $('#random').title = t('btn.random.title');
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
}
document.querySelectorAll('.lang button').forEach((b) => { b.onclick = () => setLang(b.dataset.lang); });
onLangChange(() => {
  renderStaticText();
  renderStatus();
  if (view === 'home') renderHome();
  else { renderSelect(); renderSide(); renderExamBar(); if (currentExercise().lobby) openCurrent(); }
  announce(`${ANSI.dim}${t('term.lang')}${ANSI.reset}`);
});

$('#home').addEventListener('click', (e) => { if (e.target.closest('a')) window.scrollTo(0, 0); });

setInterval(() => {
  checkClock();
  if (view === 'work' && app === 'exam') renderExamBar();
}, 1000);

// ---------- boot ----------
let compilerPct = 0;
function renderStatus() {
  $('#status').textContent = compilerPct >= 100 ? t('status.ready') : compilerPct ? t('status.loadingPct', compilerPct) : t('status.loading');
}
onCompilerProgress((pct) => { compilerPct = pct; renderStatus(); });
renderStatus();
warmUp().then(() => { compilerPct = 100; renderStatus(); });
renderStaticText();

// Keep the site and the compiler in the browser (see src/sw.template.js). Only in the built site.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

route();
checkClock();
term.write(t('term.banner').join('\n') + '\n\n');
shell.prompt();
