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

import { exercises, byId } from './exercises.js';
import { Shell } from './shell.js';
import { onCompilerProgress, warmUp } from './toolchain.js';

const $ = (s) => document.querySelector(s);
const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

// ---------- state ----------
let exercise = byId[store.get('current', 'first_word')] || exercises[0];
let mode = 'subject';
let step = 0;
const workspaces = new Map(); // exercise id -> Map(name -> {data, exec})

function workspaceFor(ex) {
  if (!workspaces.has(ex.id)) {
    const files = new Map();
    files.set(ex.file, { data: store.get(`code:${ex.id}`, ex.starter), exec: false });
    if (ex.kind === 'function') files.set('main.c', { data: ex.testMain, exec: false });
    workspaces.set(ex.id, files);
  }
  return workspaces.get(ex.id);
}

// ---------- editor ----------
const vimMode = new Compartment();
let vimOn = store.get('vim', false);
const editor = new EditorView({
  parent: $('#editor'),
  state: EditorState.create({
    doc: '',
    extensions: [
      vimMode.of(vimOn ? vim() : []),
      basicSetup,
      keymap.of([indentWithTab]),
      cpp(),
      oneDark,
      EditorState.tabSize.of(4),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged) return;
        const code = u.state.doc.toString();
        workspaceFor(exercise).get(exercise.file).data = code;
        store.set(`code:${exercise.id}`, code);
      }),
    ],
  }),
});

function setEditorText(text) {
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text } });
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
  if (confirm('Repor o código inicial? Perdes o que escreveste neste exercício.')) setEditorText(exercise.starter);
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
  workspace: () => ({ files: workspaceFor(exercise), exercise }),
  onGrade: (ex, ok) => {
    if (ok) { store.set(`done:${ex.id}`, true); renderSelect(); }
  },
});

$('#grade').onclick = () => { shell.typeAndRun('grademe'); term.focus(); };

// ---------- side panel ----------
function renderSelect() {
  const sel = $('#exercise');
  sel.innerHTML = '';
  for (const ex of exercises) {
    const o = document.createElement('option');
    o.value = ex.id;
    o.textContent = `${store.get(`done:${ex.id}`) ? '✓ ' : ''}Nível ${ex.level} · ${ex.id}`;
    sel.append(o);
  }
  sel.value = exercise.id;
}

function renderSide() {
  const side = $('#side');
  const meta = `<div class="meta">Nível ${exercise.level} · ficheiro <code>${exercise.file}</code> · funções permitidas: <code>${exercise.allowed}</code></div>`;
  if (mode === 'subject') {
    side.innerHTML = `<h1>${exercise.id}</h1>${meta}${exercise.subject}`;
    return;
  }
  const steps = exercise.steps;
  const s = steps[step];
  side.innerHTML = `
    <h1>${exercise.id}</h1>${meta}
    <div class="steps-nav">${steps.map((_, i) => `<span class="dot ${i <= step ? 'on' : ''}"></span>`).join('')}</div>
    <div class="step">
      <h2>Passo ${step + 1} de ${steps.length} — ${s.title}</h2>
      ${s.body}
    </div>
    <div class="step-buttons">
      <button class="btn" id="prev" ${step === 0 ? 'disabled' : ''}>← anterior</button>
      <button class="btn primary" id="next" ${step === steps.length - 1 ? 'disabled' : ''}>próximo passo →</button>
    </div>`;
  $('#prev').onclick = () => { step--; renderSide(); };
  $('#next').onclick = () => { step++; renderSide(); };
}

document.querySelectorAll('.tab').forEach((t) => {
  t.onclick = () => {
    mode = t.dataset.mode;
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
    renderSide();
  };
});

function openExercise(ex) {
  exercise = ex;
  step = 0;
  store.set('current', ex.id);
  $('#filename').textContent = `~/rendu/${ex.id}/${ex.file}`;
  setEditorText(workspaceFor(ex).get(ex.file).data);
  renderSelect();
  renderSide();
}

$('#exercise').onchange = (e) => {
  openExercise(byId[e.target.value]);
  term.write(`\r\x1b[K\x1b[2mexercício: ${exercise.id}\x1b[0m\n`);
  shell.prompt();
};

// ---------- boot ----------
const status = $('#status');
onCompilerProgress((pct) => {
  status.textContent = pct < 100 ? `a carregar o compilador… ${pct}%` : 'compilador pronto';
});
status.textContent = 'a carregar o compilador…';
warmUp().then(() => { status.textContent = 'compilador pronto'; });

openExercise(exercise);
term.write('\x1b[1mExam Rank 02 — treino\x1b[0m\n');
term.write('Escreve o código no editor e usa este terminal para compilar e testar.\n');
term.write('Escreve \x1b[36mhelp\x1b[0m para ver os comandos.\n\n');
shell.prompt();
