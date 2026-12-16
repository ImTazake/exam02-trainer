import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import './style.css';
import '@xterm/xterm/css/xterm.css';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { EditorView, basicSetup } from 'codemirror';
import { syntaxHighlighting, HighlightStyle, indentUnit, indentService } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { EditorState, Compartment, Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab, indentMore, indentLess, insertNewlineAndIndent } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { watchCodeBlocks } from './codehl.js';
import { exDiagramHtml } from './diagrams.js';
import { setDiagnostics, lintGutter, forEachDiagnostic, diagnosticCount } from '@codemirror/lint';
import { oneDark } from '@codemirror/theme-one-dark';

import { exercises, byId, LEVELS, loadSteps } from './exercises/index.js';
import { Shell, catE } from './shell.js';
import { reindent, lineIndent } from './reindent.js';
import { traceText, traceHtml, traceCommand } from './trace.js';
import { icon } from './icons.js';
import { onCompilerProgress, warmUp } from './toolchain.js';
import { initTrail, renderTrail, trailTheme, rateHtml, exerciseRate, trailProgress, trailBarHtml, trailExamFor, trailExamPassed } from './trail.js';
import { t, lang, setLang, onLangChange } from './i18n.js';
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
// settings from the ⚙ dialog (see renderSettings)
const SETTINGS = { font: 13, editor: 'site', term: 'site', format: true, marks: true, recheck: true, keybar: true };
const settings = { ...SETTINGS, ...store.get('settings', {}) };

// Placeholder shown in exam mode before an exam starts or after it ends.
const LOBBY = { id: 'exame', file: 'nada.c', kind: 'program', tests: [], lobby: true };

function currentExercise() {
  if (app === 'train') return trainEx;
  return exam.running ? byId[exam.current.id] : LOBBY;
}

const workspaces = new Map(); // `${app}:${id}` -> Map(name -> {data, exec})
// The trail keeps its own drafts, so an exercise never opens there with the code already written
// (and maybe solved) while practising it: one per mini-exam attempt, one for an exercise step.
const trailRun = (ex) => (app === 'train' && !ex.lobby ? trailExamFor(ex.id) : null);
// opened from the trail (trailEx, read from sessionStorage: this runs before it is declared)
const fromTrail = (ex) => app === 'train' && !ex.lobby && sessionStorage.getItem('trailEx') === ex.id;
const codeKey = (ex) => {
  const r = trailRun(ex);
  if (r) return `tecode:${r.start}:${ex.id}`;
  if (fromTrail(ex)) return `trcode:${ex.id}`;
  return `${app === 'exam' ? 'examcode' : 'code'}:${ex.id}`;
};
// "done" as seen where the exercise is open: on the trail, only what was passed there counts
const doneHere = (ex) => {
  const r = trailRun(ex);
  return r ? r.passed.includes(ex.id) : !!store.get(fromTrail(ex) ? `trailex:${ex.id}` : `done:${ex.id}`);
};

function workspaceFor(ex) {
  const key = `${app}:${trailRun(ex)?.start ?? (fromTrail(ex) ? 'trail' : '')}:${ex.id}`;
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
const themeComp = new Compartment();
let theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

// escape sequences (\n, \t, \0, \\ …) stand out from the rest of the string: in C they are one
// character, and missing a \n (or writing /n) is a common exam mistake
const escapeStyle = (color, extra = {}) => Prec.highest(syntaxHighlighting(HighlightStyle.define([
  { tag: tags.escape, color, fontWeight: '700', ...extra },
])));

const DARK_EDITOR = [oneDark, escapeStyle('#56b6c2'), Prec.highest(EditorView.theme({
  '&': { backgroundColor: '#0f1319', color: '#d8dee9' },
  '.cm-gutters': { backgroundColor: '#0f1319', color: '#4b5565', border: 'none', paddingLeft: '6px' },
  '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.035)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#9aa4b5' },
  '.cm-content': { caretColor: '#00babc', padding: '10px 0' },
  '.cm-cursor': { borderLeftColor: '#00babc', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'rgba(0, 186, 188, 0.22) !important' },
  '.cm-foldGutter span': { color: '#4b5565' },
  '&.cm-focused': { outline: 'none' },
}, { dark: true }))];

const LIGHT_HIGHLIGHT = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.modifier], color: '#a626a4' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], color: '#b25c00' },
  { tag: [tags.string, tags.character], color: '#2e7d32' },
  { tag: tags.number, color: '#b25c00' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#8a94a3', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName))], color: '#1f5fbf' },
  { tag: [tags.processingInstruction, tags.meta], color: '#a626a4' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#3a4350' },
  { tag: tags.variableName, color: '#161b22' },
  { tag: tags.propertyName, color: '#0b6e70' },
]);
const LIGHT_EDITOR = [syntaxHighlighting(LIGHT_HIGHLIGHT), escapeStyle('#0b62c4'), Prec.highest(EditorView.theme({
  '&': { backgroundColor: '#ffffff', color: '#161b22' },
  '.cm-gutters': { backgroundColor: '#ffffff', color: '#a0a8b5', border: 'none', paddingLeft: '6px' },
  '.cm-activeLine': { backgroundColor: 'rgba(0, 137, 139, 0.05)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#3a4350' },
  '.cm-content': { caretColor: '#00898b', padding: '10px 0' },
  '.cm-cursor': { borderLeftColor: '#00898b', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'rgba(0, 137, 139, 0.18) !important' },
  '.cm-foldGutter span': { color: '#a0a8b5' },
  '&.cm-focused': { outline: 'none' },
}, { dark: false }))];
// More editor themes for the ⚙ dialog, built from a palette.
function makeEditorTheme(c) {
  const style = HighlightStyle.define([
    { tag: [tags.keyword, tags.controlKeyword, tags.modifier, tags.operatorKeyword], color: c.kw },
    { tag: [tags.typeName, tags.standard(tags.typeName)], color: c.type },
    { tag: [tags.string, tags.character], color: c.str },
    { tag: [tags.number, tags.bool, tags.null], color: c.num },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: c.com, fontStyle: 'italic' },
    { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName))], color: c.fn },
    { tag: [tags.processingInstruction, tags.meta], color: c.meta },
    { tag: [tags.operator, tags.punctuation, tags.bracket], color: c.op },
    { tag: tags.variableName, color: c.fg },
    { tag: tags.propertyName, color: c.prop },
  ]);
  return [syntaxHighlighting(style), escapeStyle(c.esc, c.escExtra), Prec.highest(EditorView.theme({
    '&': { backgroundColor: c.bg, color: c.fg },
    '.cm-gutters': { backgroundColor: c.bg, color: c.gutter, border: 'none', paddingLeft: '6px' },
    '.cm-activeLine': { backgroundColor: c.active },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: c.fg },
    '.cm-content': { caretColor: c.caret, padding: '10px 0' },
    '.cm-cursor': { borderLeftColor: c.caret, borderLeftWidth: '2px' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: `${c.sel} !important` },
    '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': { backgroundColor: c.sel, color: 'inherit' },
    '.cm-foldGutter span': { color: c.gutter },
    '&.cm-focused': { outline: 'none' },
  }, { dark: c.dark }))];
}
// palettes; dark and light are only used for the previews (their themes are above)
const EDITOR_PALETTES = {
  dark: { bg: '#0f1319', fg: '#d8dee9', kw: '#c678dd', type: '#e5c07b', str: '#98c379', num: '#d19a66', fn: '#61afef', esc: '#56b6c2' },
  light: { bg: '#ffffff', fg: '#161b22', kw: '#a626a4', type: '#b25c00', str: '#2e7d32', num: '#b25c00', fn: '#1f5fbf', esc: '#0b62c4' },
  // vim's default colours on a black terminal, as on the exam machines
  exam: {
    dark: true, bg: '#000000', fg: '#e5e5e5', gutter: '#6c6c6c', active: 'rgba(255, 255, 255, 0.05)', sel: 'rgba(255, 255, 255, 0.22)', caret: '#e5e5e5',
    kw: '#ffff60', type: '#60ff60', str: '#ffa0a0', num: '#ffa0a0', com: '#80a0ff', fn: '#e5e5e5', meta: '#ff80ff', op: '#e5e5e5', prop: '#40ffff', esc: '#ffa500',
  },
  green: {
    dark: true, bg: '#020a04', fg: '#4af27a', gutter: '#1f6b37', active: 'rgba(74, 242, 122, 0.06)', sel: 'rgba(74, 242, 122, 0.22)', caret: '#7dff9f',
    kw: '#a6ffbe', type: '#7dff9f', str: '#d7f25c', num: '#d7f25c', com: '#2a9a50', fn: '#c2ffd3', meta: '#8affc1', op: '#3ccf68', prop: '#8affc1', esc: '#ffffff',
  },
  night: {
    dark: true, bg: '#0d1526', fg: '#c8d3f5', gutter: '#4b5a85', active: 'rgba(130, 170, 255, 0.06)', sel: 'rgba(130, 170, 255, 0.25)', caret: '#ffc777',
    kw: '#c099ff', type: '#ffc777', str: '#c3e88d', num: '#ff966c', com: '#7a88cf', fn: '#82aaff', meta: '#86e1fc', op: '#89ddff', prop: '#4fd6be', esc: '#86e1fc',
  },
  // pure black and white with strong colours; escapes underlined
  contrast: {
    dark: true, bg: '#000000', fg: '#ffffff', gutter: '#8a8a8a', active: 'rgba(255, 255, 255, 0.08)', sel: 'rgba(255, 255, 0, 0.3)', caret: '#ffff00',
    kw: '#00e5ff', type: '#00ff88', str: '#ffffff', num: '#ffd400', com: '#a0a0a0', fn: '#ffffff', meta: '#ff9bf0', op: '#ffffff', prop: '#7fdbff',
    esc: '#ff3df2', escExtra: { textDecoration: 'underline 2px', textUnderlineOffset: '3px' },
  },
  // deep purple, pink and cyan; escapes glow yellow
  neon: {
    dark: true, bg: '#1a1033', fg: '#efe6ff', gutter: '#6b5a99', active: 'rgba(255, 79, 216, 0.07)', sel: 'rgba(255, 79, 216, 0.25)', caret: '#ff4fd8',
    kw: '#ff4fd8', type: '#ff9e64', str: '#4ff0ff', num: '#ffa3f0', com: '#7d6aa8', fn: '#a8ff60', meta: '#ff4fd8', op: '#c6b8ef', prop: '#4ff0ff',
    esc: '#fff95b', escExtra: { textShadow: '0 0 6px rgba(255, 249, 91, 0.8)' },
  },
  // warm dark forest; escapes in bright orange
  forest: {
    dark: true, bg: '#1b2119', fg: '#d9d4c0', gutter: '#5f6b56', active: 'rgba(217, 212, 192, 0.05)', sel: 'rgba(160, 200, 120, 0.22)', caret: '#e8a93b',
    kw: '#e07a5f', type: '#e8c26a', str: '#9cc46f', num: '#d9a7c7', com: '#6f7d62', fn: '#7fb7be', meta: '#e07a5f', op: '#b5ae96', prop: '#a3c9a8',
    esc: '#ff8a1f', escExtra: { textDecoration: 'underline dotted 2px', textUnderlineOffset: '3px' },
  },
  // cool light blue-white; escapes in red
  ice: {
    dark: false, bg: '#eef5fb', fg: '#1d2b3a', gutter: '#93a7ba', active: 'rgba(40, 110, 180, 0.07)', sel: 'rgba(40, 110, 180, 0.2)', caret: '#1565c0',
    kw: '#1d4ed8', type: '#0e7490', str: '#4b6584', num: '#7c3aed', com: '#8aa0b5', fn: '#0f3d6e', meta: '#6d28d9', op: '#41566b', prop: '#0e7490',
    esc: '#e11d48', escExtra: { textDecoration: 'underline 2px', textUnderlineOffset: '3px' },
  },
  paper: {
    dark: false, bg: '#f6f1e7', fg: '#3b3228', gutter: '#b3a893', active: 'rgba(120, 90, 40, 0.07)', sel: 'rgba(160, 110, 40, 0.2)', caret: '#a0522d',
    kw: '#8b3a62', type: '#a0522d', str: '#4a7a2c', num: '#b5651d', com: '#9a8f80', fn: '#2f5d8a', meta: '#8b3a62', op: '#5c5147', prop: '#2a7a78', esc: '#c0262d',
  },
};
const EDITOR_THEMES = {
  dark: DARK_EDITOR,
  light: LIGHT_EDITOR,
  exam: makeEditorTheme(EDITOR_PALETTES.exam),
  green: makeEditorTheme(EDITOR_PALETTES.green),
  night: makeEditorTheme(EDITOR_PALETTES.night),
  paper: makeEditorTheme(EDITOR_PALETTES.paper),
  contrast: makeEditorTheme(EDITOR_PALETTES.contrast),
  neon: makeEditorTheme(EDITOR_PALETTES.neon),
  forest: makeEditorTheme(EDITOR_PALETTES.forest),
  ice: makeEditorTheme(EDITOR_PALETTES.ice),
};
const EDITOR_CHOICES = ['site', 'dark', 'light', 'exam', 'green', 'night', 'paper', 'contrast', 'neon', 'forest', 'ice'];
// 'site' follows the light/dark theme of the site
const editorThemeKey = (th) => (EDITOR_THEMES[settings.editor] ? settings.editor : th === 'light' ? 'light' : 'dark');
const editorTheme = (th) => EDITOR_THEMES[editorThemeKey(th)];
const readOnly = new Compartment();
let vimOn = store.get('vim', false);
let loading = false;
// what every C editor on the site shares (the main one and the trail's)
const codeExtensions = [
  basicSetup,
  keymap.of([indentWithTab]),
  cpp(),
  EditorState.tabSize.of(4),
  // phone keyboards send Enter as text input, not as a key: indent the new line there too
  EditorView.inputHandler.of((view, from, to, text) => (text === '\n' ? insertNewlineAndIndent(view) : false)),
  indentUnit.of('\t'), // Tab and auto-indent insert a real tab, 4 columns wide (as the Norm and vim at the exam)
  // new lines, and a { } or else typed at the start of a line, take the Norm's indentation
  // (the same rules grademe uses to re-indent, src/reindent.js), so a { lines up with its while
  indentService.of((cx, pos) => {
    const line = cx.lineAt(pos, 1);
    // a simulated break (Enter) starts the line without a newline before it
    const end = cx.simulatedBreak === line.from ? line.from : Math.max(line.from - 1, 0);
    const tabs = lineIndent(cx.state.doc.sliceString(0, end), line.text);
    return tabs === null ? null : tabs * cx.unit;
  }),
  EditorState.languageData.of(() => [{ indentOnInput: /^\s*(?:\{|\}|else)$/ }]),
  // a long line scrolls sideways with the cursor kept clear of the edge, so the end of the
  // line is easy to see and to tap (on a phone the editor is only ~40 columns wide)
  EditorView.scrollMargins.of(() => ({ left: 24, right: 56 })),
];
const editor = new EditorView({
  parent: $('#editor'),
  state: EditorState.create({
    doc: '',
    extensions: [
      vimMode.of([]), // vim is loaded only when it is turned on (setVim)
      readOnly.of([]),
      ...codeExtensions,
      themeComp.of(editorTheme(theme)),
      lintGutter(),
      // an error mark goes away as soon as its line is edited (in the same transaction, so
      // the other marks keep their place however fast the edits come)
      EditorState.transactionExtender.of(dropEditedDiagnostics),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged || loading) return;
        if (diagLive && settings.recheck) scheduleRecheck();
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
  stopRecheck();
  editor.dispatch(setDiagnostics(editor.state, []));
  editor.dispatch({
    changes: { from: 0, to: editor.state.doc.length, insert: text },
    effects: readOnly.reconfigure(locked ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : []),
  });
  loading = false;
}

// The vim keymap is a big module: it is fetched the first time vim mode is turned on.
async function setVim(on) {
  vimOn = on;
  store.set('vim', vimOn);
  updateVimButton();
  const { vim } = on ? await import('@replit/codemirror-vim') : {};
  if (vimOn === on) editor.dispatch({ effects: vimMode.reconfigure(on ? vim() : []) });
}
if (vimOn) setVim(true);
$('#vim').onclick = () => {
  setVim(!vimOn);
  editor.focus();
};
function updateVimButton() {
  $('#vim').textContent = 'vim';
  $('#vim').classList.toggle('on', vimOn);
  $('#vim').setAttribute('aria-pressed', String(vimOn));
}
updateVimButton();

$('#reset').onclick = () => {
  if (!confirm(t('confirm.reset'))) return;
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: trainEx.starter } });
  startAttempt(trainEx.id);
  renderTimer();
};

// ---------- terminal ----------
const TERM_THEMES = {
  dark: {
    background: '#080a0e', foreground: '#d8dee9', cursor: '#00babc', cursorAccent: '#080a0e',
    selectionBackground: 'rgba(0, 186, 188, 0.3)',
    black: '#1b212b', red: '#f85149', green: '#3fb950', yellow: '#e3a23b', blue: '#58a6ff',
    magenta: '#bc8cff', cyan: '#2ee6d6', white: '#d8dee9',
    brightBlack: '#5d6778', brightRed: '#ff7b72', brightGreen: '#56d364', brightYellow: '#f2cc60',
    brightBlue: '#79c0ff', brightMagenta: '#d2a8ff', brightCyan: '#56f0e3', brightWhite: '#ffffff',
  },
  light: {
    background: '#fbfcfd', foreground: '#1f2630', cursor: '#00898b', cursorAccent: '#fbfcfd',
    selectionBackground: 'rgba(0, 137, 139, 0.22)',
    black: '#1f2630', red: '#cf222e', green: '#1a7f37', yellow: '#9a6700', blue: '#0969da',
    magenta: '#8250df', cyan: '#00797b', white: '#6e7781',
    brightBlack: '#6e7781', brightRed: '#a40e26', brightGreen: '#116329', brightYellow: '#7d4e00',
    brightBlue: '#0550ae', brightMagenta: '#6639ba', brightCyan: '#005c5e', brightWhite: '#1f2630',
  },
  // plain black and white, like the terminal on the exam machines
  exam: {
    background: '#000000', foreground: '#e5e5e5', cursor: '#e5e5e5', cursorAccent: '#000000',
    selectionBackground: 'rgba(255, 255, 255, 0.25)',
    black: '#000000', red: '#cd3131', green: '#0dbc79', yellow: '#e5e510', blue: '#2472c8',
    magenta: '#bc3fbc', cyan: '#11a8cd', white: '#e5e5e5',
    brightBlack: '#666666', brightRed: '#f14c4c', brightGreen: '#23d18b', brightYellow: '#f5f543',
    brightBlue: '#3b8eea', brightMagenta: '#d670d6', brightCyan: '#29b8db', brightWhite: '#ffffff',
  },
  // green phosphor; errors stay red so they still stand out
  green: {
    background: '#020a04', foreground: '#4af27a', cursor: '#4af27a', cursorAccent: '#020a04',
    selectionBackground: 'rgba(74, 242, 122, 0.25)',
    black: '#0b1a0f', red: '#ff6b5e', green: '#7dff9f', yellow: '#d7f25c', blue: '#5fd7a8',
    magenta: '#9ff2b8', cyan: '#8affc1', white: '#4af27a',
    brightBlack: '#2a7a43', brightRed: '#ff8f84', brightGreen: '#a6ffbe', brightYellow: '#ebff8a',
    brightBlue: '#8af0c8', brightMagenta: '#c2ffd3', brightCyan: '#b5ffd8', brightWhite: '#d9ffe4',
  },
  // warm dark blue, easy on the eyes
  night: {
    background: '#0d1526', foreground: '#c8d3f5', cursor: '#ffc777', cursorAccent: '#0d1526',
    selectionBackground: 'rgba(130, 170, 255, 0.28)',
    black: '#1b2540', red: '#ff757f', green: '#c3e88d', yellow: '#ffc777', blue: '#82aaff',
    magenta: '#c099ff', cyan: '#86e1fc', white: '#c8d3f5',
    brightBlack: '#5b6a96', brightRed: '#ff98a0', brightGreen: '#d3f0a8', brightYellow: '#ffd79e',
    brightBlue: '#a4c2ff', brightMagenta: '#d4b8ff', brightCyan: '#b2ecfd', brightWhite: '#ffffff',
  },
};
const TERM_CHOICES = ['site', 'dark', 'light', 'exam', 'green', 'night'];
// 'site' follows the light/dark theme of the site
const termTheme = (th) => TERM_THEMES[settings.term === 'site' || !TERM_THEMES[settings.term] ? th : settings.term];
const TERM_FONT = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
const term = new Terminal({
  convertEol: true,
  cursorBlink: true,
  fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
  fontSize: settings.font,
  lineHeight: 1.25,
  fontWeight: 'normal',
  fontWeightBold: '700',
  theme: termTheme(theme),
});
const fit = new FitAddon();
term.loadAddon(fit);
term.open($('#terminal'));
new ResizeObserver(() => fit.fit()).observe($('#terminal'));
// On a phone the screen fits only ~45 columns: the terminal gets 80, as at the exam, and
// scrolls sideways (following the cursor while you type), so long lines don't wrap.
const TERM_COLS = 80;
const narrowTerm = matchMedia('(max-width: 900px)');
const cellWidth = () => term._core?._renderService?.dimensions?.css?.cell?.width || 0;
function sizeTerm() {
  const cell = narrowTerm.matches ? cellWidth() : 0;
  // + the left padding of #terminal and room for xterm's scrollbar
  $('#terminal').style.minWidth = cell ? `${Math.ceil(TERM_COLS * cell) + 12 + 16}px` : '';
  fit.fit();
}
narrowTerm.addEventListener('change', sizeTerm);
term.onCursorMove(() => {
  const box = $('.term-scroll');
  if (box.scrollWidth <= box.clientWidth) return;
  const x = 12 + term.buffer.active.cursorX * cellWidth();
  if (x < box.scrollLeft + 24 || x > box.scrollLeft + box.clientWidth - 32) box.scrollLeft = Math.max(0, x - box.clientWidth * 0.6);
});
sizeTerm();
// Switch to the bundled mono font once it has loaded (xterm measures the font when it is set).
document.fonts.load(`13px ${TERM_FONT}`).then(() => { term.options.fontFamily = TERM_FONT; sizeTerm(); });

const shell = new Shell(term, {
  workspace: () => {
    const ex = currentExercise();
    return { files: workspaceFor(ex), exercise: ex };
  },
  strict: () => app === 'exam' || trailExamNow(),
  canGrade: () => {
    if (app === 'train') return null;
    checkClock();
    if (!exam.state) return t('grade.notStarted');
    if (exam.finished) return t('grade.finished');
    return null;
  },
  onGrade: (ex, ok) => {
    recordActivity(ok);
    // on a phone the page scrolls: bring the end of the terminal (SUCCESS / FAILURE) into view
    if (matchMedia('(max-width: 900px)').matches) setTimeout(() => $('.term-wrap').scrollIntoView({ behavior: 'smooth', block: 'end' }), 100);
    return app === 'exam' ? examGraded(ok) : trainingGraded(ex, ok);
  },
  status: examshellStatus,
  beforeGrade: () => { if (settings.format) formatCode(); },
  onCompile: (stderr) => { if (settings.marks) showDiagnostics(stderr); },
  onTrace: saveTrace,
  traces: () => loadTraces().map((tr) => ({ name: traceName(tr), text: traceText(tr) })),
});

// ---------- traces ----------
// Failed grademe runs (src/trace.js), newest first, kept in localStorage and shown in ~/traces.
const TRACES_MAX = 30;
const loadTraces = () => store.get('traces', []);
const traceName = (tr) => `${tr.n}-${tr.id}.trace`;
function saveTrace(tr) {
  const list = loadTraces();
  const entry = { n: (list[0]?.n ?? -1) + 1, ...tr };
  list.unshift(entry);
  store.set('traces', list.slice(0, TRACES_MAX));
  renderTraceButton();
  return traceName(entry);
}
/** The latest trace of the exercise on screen, in the current mode. */
function currentTrace() {
  const ex = currentExercise();
  return loadTraces().find((tr) => tr.id === ex.id && tr.mode === app) ?? null;
}
function renderTraceButton() {
  const b = $('#trace');
  b.hidden = !currentTrace();
  b.innerHTML = `${icon('list', 13)}<span>trace</span>`;
  b.title = t('btn.trace.title');
}
function openTraces(n) {
  const list = loadTraces();
  const pick = $('#trace-pick');
  const date = (ms) => new Date(ms).toLocaleTimeString(lang === 'pt' ? 'pt-PT' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  pick.innerHTML = list.map((tr) => `<option value="${tr.n}">${traceName(tr)} · ${date(tr.at)}</option>`).join('');
  pick.parentElement.hidden = !list.length;
  $('#trace-title').innerHTML = `${icon('list', 17)}${t('trace.title')}`;
  $('#trace-close').innerHTML = `${icon('x', 13)}${t('trace.close')}`;
  const tr = list.find((x) => x.n === n) ?? list[0];
  if (tr) pick.value = String(tr.n);
  $('#trace-body').innerHTML = tr ? traceHtml(tr, icon) : `<p class="meta">${t('trace.empty')}</p>`;
  const runBtn = $('#trace-run');
  if (runBtn) {
    const ex = currentExercise();
    runBtn.hidden = !(tr.id === ex.id && tr.mode === app && !shell.busy);
    runBtn.onclick = () => {
      $('#trace-dialog').close();
      shell.typeAndRun(`cd ~/rendu/${tr.id} && ${traceCommand(tr)}`);
      term.focus();
    };
  }
  if (!$('#trace-dialog').open) $('#trace-dialog').showModal();
}
$('#trace').onclick = () => openTraces(currentTrace()?.n);
$('#trace-pick').onchange = (e) => openTraces(Number(e.target.value));
$('#trace-close').onclick = () => $('#trace-dialog').close();
$('#trace-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

/** What `examshell` prints: the mode, the exercise and where its files are. */
function examshellStatus() {
  const ex = currentExercise();
  if (app === 'exam') {
    checkClock();
    if (!exam.state) return [t('es.lobby')];
    if (exam.finished) return [t('es.over')];
    const cur = exam.current;
    return [
      t('es.exam', cur.level, LEVELS.length, ex.id, formatClock(exam.remaining()), exam.state.points),
      `${t('es.subject')}: ~/subjects/${ex.id}/subject.en.txt`,
      `${t('es.rendu')}: ~/rendu/${ex.id}/${ex.file}`,
      t('es.grade'),
    ];
  }
  return [
    t('es.train', ex.id, ex.level),
    `${t('es.subject')}: ~/subjects/${ex.id}/subject.en.txt`,
    `${t('es.rendu')}: ~/rendu/${ex.id}/${ex.file}`,
    t('es.grade'),
  ];
}

$('#grade').onclick = () => { shell.typeAndRun('grademe'); term.focus(); };
// Ctrl+Enter (Cmd+Enter on a Mac) runs grademe from anywhere, the editor included
// (captured before CodeMirror, which would insert a blank line).
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !(isMac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return;
  if (view !== 'work' || shell.busy || $('#grade').disabled || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  e.stopPropagation();
  $('#grade').click();
}, true);

function setTheme(next) {
  theme = next;
  store.set('theme', theme);
  document.documentElement.dataset.theme = theme;
  applySettings();
  renderThemeButton();
}
function renderThemeButton() {
  $('#theme').innerHTML = icon(theme === 'light' ? 'moon' : 'sun', 16);
  $('#theme').title = t(theme === 'light' ? 'theme.toDark' : 'theme.toLight');
  $('#theme').setAttribute('aria-label', $('#theme').title);
  document.querySelector('meta[name=theme-color]').content = theme === 'light' ? '#f4f6f9' : '#0b0e13';
}
$('#theme').onclick = () => setTheme(theme === 'light' ? 'dark' : 'light');

/** Print a line above the prompt when the shell is idle (e.g. from a timer or a button). */
let announcedApp = null; // the mode the terminal last announced (route)
function announce(text) {
  if (shell.busy) { shell.println(text); return; }
  term.write(`\r\x1b[K${text}\n`);
  shell.prompt();
}

// ---------- training ----------
// Time on the current practice exercise: counts while the exercise is open and the page is visible,
// and stops at the first grademe that passes. The best time is kept in best:<id>.
// It does not run in "learn step by step" (no timer there, and a pass there sets no record).
let attempt = { id: null, ms: 0, passedMs: null };
let lastTick = Date.now();
function startAttempt(id) { attempt = { id, ms: 0, passedMs: null }; }
const formatMs = (ms) => {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};
function tickTimer() {
  const now = Date.now();
  const dt = Math.min(now - lastTick, 5000); // a sleeping laptop does not count
  lastTick = now;
  if (view !== 'work' || app !== 'train' || sideMode === 'learn' || document.hidden || attempt.passedMs !== null) return;
  if (attempt.id !== trainEx.id) startAttempt(trainEx.id);
  attempt.ms += dt;
  renderTimer();
}
function renderTimer() {
  const el = $('#ex-timer');
  if (!el) return;
  if (attempt.id !== trainEx.id) startAttempt(trainEx.id);
  const passed = attempt.passedMs !== null;
  el.classList.toggle('ok', passed);
  el.innerHTML = `${icon(passed ? 'check' : 'timer', 13)}${formatMs(passed ? attempt.passedMs : attempt.ms)}`;
}

// Spaced review: after each pass the exercise comes back after 1, 3, 7, 14, 30, 60 days.
const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];
const DAY = 86_400_000;
const reviewOf = (id) => store.get(`rev:${id}`);
function reviewDue(id, now = Date.now()) {
  const r = reviewOf(id);
  if (!r) return false;
  return now - r.at >= REVIEW_DAYS[Math.min(r.n, REVIEW_DAYS.length) - 1] * DAY;
}
function recordReview(id) {
  const r = reviewOf(id);
  const n = !r ? 1 : reviewDue(id) ? r.n + 1 : r.n;
  store.set(`rev:${id}`, { at: Date.now(), n });
}
// Exercises passed before reviews existed start their schedule now.
for (const e of exercises) if (store.get(`done:${e.id}`) && !reviewOf(e.id)) store.set(`rev:${e.id}`, { at: Date.now(), n: 1 });

function trainingGraded(ex, ok) {
  if (!ok) {
    store.set(`fails:${ex.id}`, store.get(`fails:${ex.id}`, 0) + 1);
    return;
  }
  if (attempt.id === ex.id && attempt.passedMs === null && sideMode !== 'learn') {
    attempt.passedMs = attempt.ms;
    const best = store.get(`best:${ex.id}`);
    const record = best === null || attempt.ms < best;
    if (record) store.set(`best:${ex.id}`, attempt.ms);
    shell.println(`${ANSI.cyan}${t('term.time', formatMs(attempt.ms))}${ANSI.reset} ${record ? `${ANSI.green}${t('term.record')}${ANSI.reset}` : t('term.bestWas', formatMs(best))}`);
    renderTimer();
  }
  store.set(`passes:${ex.id}`, passes(ex.id) + 1);
  recordReview(ex.id);
  const first = !store.get(`done:${ex.id}`);
  store.set(`done:${ex.id}`, true);
  const inExam = !!trailExamFor(ex.id);
  if (inExam) shell.println(`${ANSI.green}${t(trailExamPassed(ex.id) ? 'term.trailExamAll' : 'term.trailExamOk')}${ANSI.reset}`);
  else if (trailEx === ex.id) {
    store.set(`trailex:${ex.id}`, Date.now());
    shell.println(`${ANSI.green}${t('term.trailDone')}${ANSI.reset}`);
  }
  renderSelect();
  if (first && SOLUTIONS[ex.id] && !inExam) shell.println(`${ANSI.cyan}${t('term.solution')}${ANSI.reset}`);
  const next = trailEx === ex.id ? null : nextSuggestion(ex);
  if (next) shell.println(t('term.next', next.id));
  renderSide();
}

/** A random exercise of a level: ones not passed yet and ones failed often come up more. */
function pickRandom(level, avoid) {
  const pool = exercises.filter((e) => e.level === level && e.id !== avoid);
  const weight = (e) => (store.get(`done:${e.id}`) ? 1 : 3) + Math.min(store.get(`fails:${e.id}`, 0), 5) + (reviewDue(e.id) ? 3 : 0);
  let r = Math.random() * pool.reduce((sum, e) => sum + weight(e), 0);
  for (const e of pool) if ((r -= weight(e)) < 0) return e.id;
  return pool.at(-1).id;
}

/**
 * The suggested next exercise: the first one not passed yet, going on from the current one in its level,
 * then the following levels, then the earlier ones. With everything passed, one that is due for review,
 * or else the one practised the fewest times (ties: the one practised longest ago).
 */
function nextSuggestion(from = trainEx) {
  const i = exercises.indexOf(from);
  const order = [...exercises.slice(i + 1), ...exercises.slice(0, i)]
    .sort((a, b) => rank(a) - rank(b));
  function rank(e) { return e.level === from.level ? 0 : e.level > from.level ? e.level : 10 + e.level; }
  const least = (a, b) => passes(a.id) - passes(b.id) || (reviewOf(a.id)?.at ?? 0) - (reviewOf(b.id)?.at ?? 0);
  return order.find((e) => !store.get(`done:${e.id}`)) ?? order.find((e) => reviewDue(e.id))
    ?? order.slice().sort(least)[0] ?? null;
}
// How many times an exercise was passed in practice (older data: at least its review count).
const passes = (id) => store.get(`passes:${id}`) ?? reviewOf(id)?.n ?? 0;
function renderNextButton() {
  const next = nextSuggestion();
  const b = $('#next-ex');
  b.innerHTML = `${icon('arrow', 15)}<span>${t('btn.next')}</span>`;
  b.disabled = !next;
  b.title = !next ? '' : !store.get(`done:${next.id}`) ? t('btn.next.title', next.id)
    : reviewDue(next.id) ? t('btn.next.review', next.id) : t('btn.next.least', next.id, passes(next.id));
}
$('#next-ex').onclick = () => {
  const next = nextSuggestion();
  if (next) location.hash = `${sideMode === 'learn' ? 'aprender' : 'treino'}/${next.id}`;
};

$('#random').onclick = () => {
  location.hash = `${sideMode === 'learn' ? 'aprender' : 'treino'}/${pickRandom(trainEx.level, trainEx.id)}`;
};

function renderSelect() {
  renderNextButton();
  const sel = $('#exercise');
  sel.innerHTML = '';
  for (const level of LEVELS) {
    const group = document.createElement('optgroup');
    group.label = t('level', level);
    for (const ex of exercises.filter((e) => e.level === level)) {
      const o = document.createElement('option');
      o.value = ex.id;
      o.textContent = `${reviewDue(ex.id) ? '↻ ' : store.get(`done:${ex.id}`) ? '✓ ' : ''}${ex.id}`;
      group.append(o);
    }
    sel.append(group);
  }
  sel.value = trainEx.id;
  renderPicker();
}

// ---------- exercise picker (desktop) ----------
// The system <select> list can barely be styled, so on desktop a button opens our own list:
// a search box, the levels with how many are done, a mark per exercise and the best time.
// Phones and tablets keep the <select> (CSS), whose system picker works better there.
const exStatus = (id) => (reviewDue(id) ? 'rev' : store.get(`done:${id}`) ? 'done' : 'todo');
const MARK = { done: '✓', rev: '↻', todo: '' };
const markHtml = (st) => `<span class="mark ${st}">${MARK[st]}</span>`;
let pickerActive = null;
function renderPicker() {
  $('#ex-btn').innerHTML = `${markHtml(exStatus(trainEx.id))}<span class="id">${trainEx.id}</span>`;
  $('#ex-btn').setAttribute('aria-label', t('picker.search'));
  if (!$('#ex-pop').hidden) renderPickerList();
}
function pickerItems() { return [...$('#ex-list').querySelectorAll('.ex-item')]; }
function setPickerActive(id, scroll) {
  pickerActive = id;
  for (const el of pickerItems()) el.classList.toggle('active', el.dataset.id === id);
  if (scroll) scrollPickerTo(id, false);
}
// scroll only the list (scrollIntoView would also scroll the popup and hide the search box);
// the level header is sticky, so keep the item below it
function scrollPickerTo(id, center) {
  const list = $('#ex-list');
  const item = list.querySelector(`.ex-item[data-id="${id}"]`);
  if (!item) return;
  const head = list.querySelector('.ex-group')?.offsetHeight ?? 0;
  const top = item.offsetTop;
  const bottom = top + item.offsetHeight;
  if (center) list.scrollTop = top - list.clientHeight / 2;
  else if (top - head < list.scrollTop) list.scrollTop = top - head;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
}
function renderPickerList() {
  const q = $('#ex-search').value.trim().toLowerCase().replace(/\s+/g, '_');
  let html = '';
  for (const level of LEVELS) {
    const all = exercises.filter((e) => e.level === level);
    const shown = all.filter((e) => e.id.includes(q));
    if (!shown.length) continue;
    const done = all.filter((e) => store.get(`done:${e.id}`)).length;
    html += `<div class="ex-group"><span>${t('level', level)}</span><span class="cnt ${done === all.length ? 'all' : ''}">${done}/${all.length}</span></div>`;
    for (const e of shown) {
      const best = store.get(`best:${e.id}`);
      const cur = e.id === trainEx.id;
      html += `<div class="ex-item${cur ? ' current' : ''}" role="option" aria-selected="${cur}" data-id="${e.id}">${markHtml(exStatus(e.id))}<span class="id">${e.id}</span>${best === null ? '' : `<span class="best">${formatMs(best)}</span>`}</div>`;
    }
  }
  $('#ex-list').innerHTML = html || `<div class="ex-empty">${t('picker.empty')}</div>`;
  const ids = pickerItems().map((el) => el.dataset.id);
  setPickerActive(ids.includes(pickerActive) ? pickerActive : ids.includes(trainEx.id) ? trainEx.id : ids[0] ?? null, false);
}
function openPicker() {
  $('#ex-pop').hidden = false;
  $('#ex-btn').setAttribute('aria-expanded', 'true');
  $('#ex-search').value = '';
  $('#ex-search').placeholder = t('picker.search');
  $('#ex-legend').innerHTML = `<span>${markHtml('done')}${t('picker.done')}</span><span>${markHtml('rev')}${t('picker.rev')}</span><span>${icon('trophy', 12)}${t('picker.best')}</span>`;
  pickerActive = trainEx.id;
  renderPickerList();
  scrollPickerTo(trainEx.id, true);
  $('#ex-search').focus();
}
function closePicker(focusButton) {
  if ($('#ex-pop').hidden) return;
  $('#ex-pop').hidden = true;
  $('#ex-btn').setAttribute('aria-expanded', 'false');
  if (focusButton) $('#ex-btn').focus();
}
function choosePicked(id) {
  closePicker(false);
  if (!id || id === trainEx.id) return;
  $('#exercise').value = id;
  $('#exercise').dispatchEvent(new Event('change'));
}
$('#ex-btn').onclick = () => ($('#ex-pop').hidden ? openPicker() : closePicker(false));
$('#ex-search').oninput = () => { pickerActive = null; renderPickerList(); };
$('#ex-list').addEventListener('mousemove', (e) => {
  const item = e.target.closest('.ex-item');
  if (item && item.dataset.id !== pickerActive) setPickerActive(item.dataset.id, false);
});
$('#ex-list').addEventListener('click', (e) => choosePicked(e.target.closest('.ex-item')?.dataset.id));
$('#ex-search').addEventListener('keydown', (e) => {
  const ids = pickerItems().map((el) => el.dataset.id);
  const i = ids.indexOf(pickerActive);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (ids.length) setPickerActive(ids[(i + (e.key === 'ArrowDown' ? 1 : -1) + ids.length) % ids.length], true);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    choosePicked(pickerActive);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closePicker(true);
  } else if (e.key === 'Tab') closePicker(false);
});
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.ex-select')) closePicker(false); });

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

/**
 * The exam subject. In Portuguese the translation is shown, with a toggle to the English original
 * (the one the real exam uses); in English, the original.
 */
/**
 * The subject text, with a little colour: the header (name, files, functions), and in the examples
 * the commands ($>...) apart from the output they must give.
 * On narrow panels the subject wraps, so the line breaks the original puts in the middle of a sentence
 * become spaces there (.nl / .sp in the CSS); on wide ones the text keeps its exact layout.
 * The ---- rule under the header is cut instead of wrapped.
 */
function softWrap(html) {
  const header = /^[^:]{3,30}:\s/;
  const isRule = (l) => /^-{10,}$/.test(l);
  const joins = (a, b) => a.length >= 45 && /^[A-Za-zÀ-ÿ(«"'`]/.test(a) && /^[A-Za-zÀ-ÿ(«"'`0-9]/.test(b)
    && !/[:;{},]$/.test(a.trimEnd()) && !header.test(a) && !header.test(b);
  const lines = html.split('\n');
  const ruleAt = lines.findIndex(isRule);
  let example = false; // inside an example: after a $> line, until a blank line
  return lines.map((line, i) => {
    if (isRule(line)) return `<span class="rule">${line}</span>`;
    const end = i === lines.length - 1 ? '' : '\n';
    if (i < ruleAt) return `<span class="hd">${line}</span>${end}`;
    if (line.startsWith('$&gt;')) { example = true; return `<span class="cmd">${line}</span>${end}`; }
    if (!line.trim()) example = false;
    if (example) return `<span class="out">${line}</span>${end}`;
    if (!end) return line;
    const next = lines[i + 1];
    return !isRule(next) && !next.startsWith('$&gt;') && joins(line, next)
      ? `${line.trimEnd()}<span class="nl">\n</span><span class="sp"> </span>` : line + end;
  }).join('');
}
// Notes from this site under the subject: headers it already provides, and rules the
// subject leaves open but the tests depend on (siteNote in the exercise).
function siteNotesHtml(ex) {
  const notes = Object.keys(ex.extraFiles ?? {}).map((h) => t('note.header', h, ex.file));
  if (ex.siteNote) notes.push(ex.siteNote[lang] ?? ex.siteNote.pt);
  return notes.length ? `<div class="site-note"><b>${icon('bulb', 14)}${t('note.title')}</b>${notes.map((n) => `<p>${n}</p>`).join('')}</div>` : '';
}
function subjectHtml(ex) {
  return subjectBoxHtml(ex) + siteNotesHtml(ex);
}
function subjectBoxHtml(ex) {
  if (!ex.original) return ex.subject;
  // the exams show only the original, as the real one does
  const both = lang === 'pt' && ex.originalPt && app !== 'exam' && !trailExamNow();
  const sl = both ? store.get('subjectLang', 'pt') : 'en';
  const btn = (v, label) => `<button class="${sl === v ? 'active' : ''}" data-subject-lang="${v}">${label}</button>`;
  // the box looks like the file in ~/subjects, with the language toggle in its header
  return `<div class="subject-box">
    <div class="subject-bar"><span class="name">${icon('file', 13)}subject.${sl}.txt</span>
      ${both ? `<div class="seg small">${btn('pt', t('subject.pt'))}${btn('en', t('subject.en'))}</div>` : ''}</div>
    <pre class="subject">${softWrap(escapeHtml(sl === 'en' ? ex.original : ex.originalPt))}</pre></div>`;
}

$('#side').addEventListener('click', (e) => {
  const b = e.target.closest('[data-subject-lang]');
  if (!b) return;
  store.set('subjectLang', b.dataset.subjectLang);
  renderSide();
});

// the exercise on screen is part of a running trail mini-exam: no test details, hints or solution
const trailExamNow = () => app === 'train' && !!trailExamFor(trainEx.id);

// Under the subject, while training: a few of grademe's tests, how the test calls the
// function, and a checklist to go through before grademe.
const shArg = (a) => (/^[\w.,:+\-*/%=@]+$/.test(a) ? a : `"${a.replace(/(["\\$`])/g, '\\$1')}"`);
function practiceHtml(ex) {
  const fn = ex.kind === 'function';
  const rows = ex.tests.slice(0, 3).map((args) => {
    const out = catE(ex.ref(args)).split('\n').filter((l, i, a) => l || i < a.length - 1);
    const shown = out.length > 5 ? [...out.slice(0, 5), '…'] : out;
    return `<li><pre>./${fn ? 'test' : 'a.out'} ${args.map(shArg).join(' ')} | cat -e</pre><pre class="out">${escapeHtml(shown.join('\n'))}</pre></li>`;
  }).join('');
  const allowed = ex.allowed.startsWith('(') ? t('check.noFns') : t('check.fns', ex.allowed.split(/,\s*/).map((f) => `<code>${f}</code>`).join(', '));
  const checks = [
    t('check.flags'),
    fn ? t('check.noMain', ex.file) : t('check.newline'),
    t('check.edges'),
    allowed,
  ];
  // on a phone they start folded, so the editor is not far down the page
  const open = matchMedia('(max-width: 900px)').matches ? '' : 'open';
  return `<div class="practice">
    <details class="card-mini" ${open}><summary><h3>${icon('terminal', 14)}${t('check.examples')}</h3></summary>
      ${fn ? `<p class="meta">${t('check.fnNote')}</p>` : ''}<ul class="ex-tests">${rows}</ul>
      ${fn && ex.testMain ? `<details class="fold"><summary>${icon('code', 14)} ${t('check.testMain')}</summary><pre>${escapeHtml(ex.testMain)}</pre></details>` : ''}</details>
    <details class="card-mini" ${open}><summary><h3>${icon('check', 14)}${t('check.title')}</h3></summary>
      <ul class="checklist">${checks.map((c) => `<li><label><input type="checkbox"><span>${c}</span></label></li>`).join('')}</ul></details>
  </div>`;
}

function solutionHtml(ex) {
  if (!SOLUTIONS[ex.id] || !doneHere(ex) || trailExamNow()) return '';
  return `<details class="fold solution"><summary>${icon('code', 15)} ${t('solution.title')}</summary>
    <div class="fold-body"><p class="meta">${t('solution.note')}</p><pre>${escapeHtml(SOLUTIONS[ex.id])}</pre></div></details>`;
}

/** Exercise title with level, file and allowed functions. */
function exHead(ex, { showDone = false, timer = false } = {}) {
  const fns = ex.allowed.startsWith('(') ? `<span class="tag">${t('tag.noFunctions')}</span>`
    : ex.allowed.split(/,\s*/).map((f) => `<span class="tag"><code>${f}</code></span>`).join('');
  const done = showDone && doneHere(ex) ? `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>` : '';
  return `<div class="ex-head">
    <div class="ex-title"><h1>${ex.id}</h1>${done}</div>
    <div class="tags"><span class="tag level">${t('level', ex.level)}</span>
      <span class="tag">${icon('file', 13)}<b>${ex.file}</b></span>${fns}${timer ? timerTags(ex) : ''}</div>
    ${showDone && exerciseRate(ex.id) ? `<div class="ex-rate">${rateHtml(exerciseRate(ex.id))}</div>` : ''}</div>`;
}

function timerTags(ex) {
  const best = store.get(`best:${ex.id}`);
  return `<span class="tag timer" id="ex-timer" title="${t('timer.title')}"></span>${best === null ? '' : `<span class="tag">${icon('trophy', 13)}${t('timer.best', formatMs(best))}</span>`}`;
}

function renderTrainingSide(side) {
  const ex = trainEx;
  const bar = trailEx === ex.id || trailExamNow() ? trailBarHtml(ex.id) : '';
  document.body.classList.toggle('trail-exam-on', trailExamNow());
  if (sideMode === 'subject') {
    side.innerHTML = `${bar}${exHead(ex, { showDone: true, timer: true })}<button class="btn small jump-code">${icon('code', 13)}${t('btn.toCode')}</button>${subjectHtml(ex)}${trailExamNow() ? '' : practiceHtml(ex)}${solutionHtml(ex)}`;
    // phones only (CSS): the editor is below the subject
    side.querySelector('.jump-code').onclick = () => $('#file-tab').closest('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderTimer();
    return;
  }
  if (!ex.steps) {
    side.innerHTML = `${exHead(ex, { showDone: true })}<p class="loading-steps">${t('step.loading')}</p>`;
    loadSteps().then(() => { if (sideMode === 'learn') renderSide(); });
    return;
  }
  const steps = lang === 'en' && ex.stepsEn ? ex.stepsEn : ex.steps;
  const quiz = lang === 'en' && ex.quizEn ? ex.quizEn : ex.quiz;
  // the quick quiz is one more "step" after the last one
  const total = steps.length + (quiz?.length ? 1 : 0);
  if (step >= total) step = total - 1;
  const onQuiz = step === steps.length;
  const nextEx = nextSuggestion();
  const isLast = step === total - 1;
  side.innerHTML = `
    ${bar}${exHead(ex, { showDone: true })}
    <div class="steps-nav">${Array.from({ length: total }, (_, i) => `<span class="dot ${i <= step ? 'on' : ''} ${i === steps.length ? 'quiz-dot' : ''}"></span>`).join('')}</div>
    ${onQuiz ? quizHtml(ex, quiz) : `<div class="step">
      <div class="kicker">${t('step.kicker', step + 1, steps.length)}</div>
      <h2>${steps[step].title}</h2>
      ${steps[step].body}
    </div>`}
    <div class="step-buttons">
      <button class="btn" id="prev" ${step === 0 ? 'disabled' : ''}>${t('step.prev')}</button>
      ${!isLast
        ? `<button class="btn primary" id="next">${step === steps.length - 1 ? t('quiz.go') : t('step.next')}</button>`
        : nextEx ? `<button class="btn primary" id="next-exercise" title="${t('btn.next.title', nextEx.id)}">${t('step.nextEx', nextEx.id)}</button>` : ''}
    </div>
    ${trailExamNow() ? '' : `<details class="fold ex-run" ${store.get('runOpen', false) ? 'open' : ''}><summary>${t('run.title')}</summary>
      <div class="fold-body"><p class="meta">${t('run.note')}</p>${exDiagramHtml(ex.id)}</div></details>`}`;
  side.querySelector('.ex-run')?.addEventListener('toggle', (e) => store.set('runOpen', e.target.open));
  $('#prev').onclick = () => { step--; renderSide(); };
  if ($('#next')) $('#next').onclick = () => { step++; renderSide(); };
  if ($('#next-exercise')) $('#next-exercise').onclick = () => { location.hash = `aprender/${nextEx.id}`; };
  side.querySelectorAll('.quiz-opt').forEach((b) => {
    b.onclick = () => {
      quizState.picked[+b.dataset.q] = +b.dataset.o;
      renderSide();
      side.querySelector(`.quiz-q[data-q="${b.dataset.q}"] .quiz-why`)?.scrollIntoView({ block: 'nearest' });
    };
  });
  const again = $('#quiz-again');
  if (again) again.onclick = () => { quizState = null; renderSide(); };
}

// Quick quiz: the options come in a random order (the right one is the first in the data),
// kept while the person stays on the exercise, so changing language does not move them.
let quizState = null; // { id, order: [[option index, ...], ...], picked: [option index or undefined, ...] }
function shuffled(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function quizHtml(ex, quiz) {
  if (quizState?.id !== ex.id) quizState = { id: ex.id, order: quiz.map((q) => shuffled(q.options.length)), picked: [] };
  const { order, picked } = quizState;
  const answered = picked.filter((p) => p !== undefined).length;
  const right = picked.filter((p) => p === 0).length;
  const questions = quiz.map((q, qi) => {
    const done = picked[qi] !== undefined;
    const opts = order[qi].map((oi) => {
      const cls = !done ? '' : oi === 0 ? 'right' : oi === picked[qi] ? 'wrong' : 'dim';
      const mark = !done ? '' : oi === 0 ? icon('check', 14) : oi === picked[qi] ? icon('x', 14) : '';
      return `<button class="quiz-opt ${cls}" data-q="${qi}" data-o="${oi}" ${done ? 'disabled' : ''}><span class="quiz-mark">${mark}</span><span>${q.options[oi]}</span></button>`;
    }).join('');
    return `<div class="quiz-q" data-q="${qi}">
      <p class="quiz-text"><b>${qi + 1}.</b> ${q.q}</p>
      <div class="quiz-opts">${opts}</div>
      ${done ? `<p class="quiz-why ${picked[qi] === 0 ? 'right' : 'wrong'}"><b>${picked[qi] === 0 ? t('quiz.right') : t('quiz.wrong')}</b> ${q.why}</p>` : ''}
    </div>`;
  }).join('');
  const result = answered === quiz.length
    ? `<div class="quiz-result ${right === quiz.length ? 'right' : ''}">${t('quiz.score', right, quiz.length)}
        <button class="btn small" id="quiz-again">${t('quiz.again')}</button></div>`
    : '';
  return `<div class="step quiz">
      <div class="kicker">${icon('bulb', 13)} ${t('quiz.kicker')}</div>
      <h2>${t('quiz.title')}</h2>
      <p class="meta">${t('quiz.sub')}</p>
      ${questions}
      ${result}
    </div>`;
}

// ---------- exam ----------
function examGraded(ok) {
  if (ok) {
    const next = exam.pass();
    shell.println(`${ANSI.green}${t('term.points', POINTS)}${ANSI.reset} ${t('term.total', exam.state.points)}`);
    if (next) {
      const ex = byId[next];
      shell.println(`${ANSI.bold}${t('term.nextEx', ex.level, `${ANSI.cyan}${ex.id}${ANSI.reset}`)}`);
      shell.println(`${ANSI.dim}${t('term.examFiles', ex.id, ex.file)}${ANSI.reset}`);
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
    bar.innerHTML = `<span class="clock">${icon('timer', 15)}${formatClock(EXAM_MS)}</span><span class="pill">${t('exam.ready')}</span>`;
    return;
  }
  const cur = exam.current;
  const dots = LEVELS.map((l) => {
    const entry = exam.state.log.find((e) => e.level === l);
    const cls = entry?.passedAt ? 'done' : exam.running && l === cur.level ? 'cur' : '';
    return `<i class="${cls}"></i>`;
  }).join('');
  const pills = [
    `<span class="clock ${ms < 15 * 60_000 ? 'low' : ''}">${icon('timer', 15)}${formatClock(ms)}</span>`,
    `<span class="pill">${t('exam.level')} <b>${exam.finished ? '—' : `${cur.level}/${LEVELS.length}`}</b> <span class="levels">${dots}</span></span>`,
    '<span class="sep"></span>',
    `<span class="pill"><b>${exam.state.points}</b> ${t('exam.points')}</span>`,
  ];
  if (exam.running) {
    pills.push('<span class="sep"></span>', `<span class="pill">${t('exam.fails')} <b>${cur.fails}</b></span>`);
    if (flashText) pills.push(`<span class="flash">${flashText}</span>`);
    pills.push(`<button class="btn ghost small danger" id="quit">${icon('flag', 13)}${t('exam.quit')}</button>`);
  } else {
    pills.push(`<span class="badge">${t('exam.over')}</span>`);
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
      <div class="ex-head"><h1 class="plain">${t('exam.title')}</h1></div>
      <div class="card">
        <div class="lobby-clock">${icon('timer', 34)}<span class="big">${formatClock(EXAM_MS)}</span></div>
        <h2>${t('exam.rules')}</h2>
        <ol class="rules">${t('exam.rulesList', LEVELS.length, POINTS, PENALTY_MIN.slice(0, -1), PENALTY_MIN.at(-1)).map((li) => `<li>${li}</li>`).join('')}</ol>
        <button class="btn primary big" id="start">${icon('play', 14)}${t('exam.start')}</button>
      </div>
      <p class="meta">${t('exam.saved')}</p>`;
    $('#start').onclick = startExam;
    return;
  }
  if (exam.running) {
    const ex = byId[exam.current.id];
    side.innerHTML = `${exHead(ex)}${subjectHtml(ex)}`;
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
  const max = POINTS * LEVELS.length;
  return `
    <div class="ex-head"><h1>${t('report.title')}</h1></div>
    <div class="card">
      <div class="score-row">
        <div class="ring" style="--p:${(100 * st.points) / max}"><span>${st.points}</span></div>
        <div class="why"><b>${st.points} / ${max} ${t('exam.points')}</b>${reason}<br>${t('report.used', formatDuration(used), formatDuration(st.penaltyMs))}</div>
      </div>
      <div class="table-wrap"><table class="report">
        <tr>${t('report.cols').map((c) => `<th>${c}</th>`).join('')}</tr>
        ${rows}
      </table></div>
    </div>
    <p class="meta">${t('report.hint')}</p>
    <button class="btn primary big" id="again">${icon('reset', 14)}${t('report.again')}</button>`;
}

function startExam() {
  exam.clear();
  for (const k of [...workspaces.keys()]) if (k.startsWith('exam:')) workspaces.delete(k);
  exam.start();
  const ex = byId[exam.current.id];
  openCurrent();
  announce(`${ANSI.bold}${t('term.examStart', `${ANSI.cyan}${ex.id}${ANSI.reset}`)}${ANSI.reset}\n${ANSI.dim}${t('term.examFiles', ex.id, ex.file)}${ANSI.reset}`);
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
    $('#file-tab').classList.add('empty');
    $('#file-tab').innerHTML = '<span id="filename" class="filename"></span>';
    const msg = exam.finished ? t('editor.over') : t('editor.lobby');
    loadEditor(msg, true);
  } else {
    $('#file-tab').classList.remove('empty');
    $('#file-tab').innerHTML = `${icon('file', 14)}<span id="filename" class="filename"><span class="dir">~/rendu/${ex.id}/</span>${ex.file}</span>`;
    loadEditor(workspaceFor(ex).get(ex.file).data, false);
  }
  renderSelect();
  renderSide();
  renderExamBar();
  renderTraceButton();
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
  b.onclick = () => {
    // the Treino tab leaves the trail: the exercise opens with the practice code again
    if (b.dataset.app === 'train' && trailEx) { setTrailEx(null); if (location.hash === `#treino/${trainEx.id}`) return route(); }
    location.hash = b.dataset.app === 'exam' ? 'exame' : b.dataset.app === 'trail' ? 'trilha' : `treino/${trainEx.id}`;
  };
});

// ---------- home page & routing ----------
// #            → página inicial
// #treino/<id> → treino, enunciado      #aprender/<id> → treino, passo a passo
// #exame       → modo exame
// #trilha      → trilha de conceitos   #trilha/<lição> → uma lição
let view = null; // 'home' | 'work' | 'trail'
// the exercise opened from the trail, if any (kept for this tab across reloads)
let trailEx = sessionStorage.getItem('trailEx');
const setTrailEx = (id) => { trailEx = id; if (id) sessionStorage.setItem('trailEx', id); else sessionStorage.removeItem('trailEx'); };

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
  const prevEx = trainEx;
  // an exercise opened from the trail: only the subject, as at the exam; passing it there
  // marks it done in the trail (or counts for the unit's mini-exam)
  if (where === 'trilha-ex' && byId[id]) {
    setTrailEx(id);
    history.replaceState(null, '', `#treino/${id}`);
    return route();
  }
  if ((where === 'treino' || where === 'aprender') && id !== trailEx) setTrailEx(null);
  if (where === 'treino' || where === 'aprender') {
    if (id && byId[id] && byId[id] !== trainEx) { trainEx = byId[id]; store.set('current', id); step = 0; }
    setSideMode(where === 'aprender' ? 'learn' : 'subject');
    view = 'work';
    setApp('train');
  } else if (where === 'exame') {
    view = 'work';
    setApp('exam');
  } else if (where === 'trilha') {
    view = 'trail';
    renderTrail($('#trail'), id);
  } else {
    view = 'home';
    renderHome();
  }
  document.body.classList.toggle('home-view', view === 'home' || view === 'trail');
  document.body.classList.toggle('trail-view', view === 'trail');
  document.querySelectorAll('.sw[data-app="trail"]').forEach((b) => b.classList.toggle('active', view === 'trail'));
  if (view === 'work') {
    applyPaneSizes();
    requestAnimationFrame(sizeTerm);
    // say the mode whenever the terminal is shown in a different one than it last said
    // (the exam never mentions the practice exercise)
    const line = (s) => `${ANSI.dim}${s}${ANSI.reset}`;
    if (announcedApp !== app) {
      announce(app === 'exam' ? line(t('term.mode', true))
        : `${line(t('term.mode', false))}\r\n${line(t('term.exercise', trainEx.id))}`);
      announcedApp = app;
    } else if (app === 'train' && trainEx !== prevEx) announce(line(t('term.exercise', trainEx.id)));
  }
}
window.addEventListener('hashchange', route);

function renderHome() {
  const isDone = (e) => store.get(`done:${e.id}`);
  const done = exercises.filter(isDone).length;
  const history = examHistory();
  const best = history.length ? Math.max(...history.map((x) => x.points)) : null;
  const max = POINTS * LEVELS.length;
  // nothing done yet anywhere: point the way in instead of showing empty counters
  const fresh = !done && !history.length && !exam.running && !trailProgress().done;

  const levels = LEVELS.map((level) => {
    const list = exercises.filter((e) => e.level === level);
    const n = list.filter(isDone).length;
    const chips = list.map((e) => `<a class="chip ${isDone(e) ? 'done' : ''}" href="#treino/${e.id}">${e.id}</a>`).join('');
    return `<div class="level"><div class="level-head"><h3>${t('level', level)}</h3>
      <button class="link" data-pick="${level}">${icon('dice', 13)}${t('home.pick')}</button><span class="count">${n} / ${list.length}</span></div>
      <div class="bar"><i style="width:${(100 * n) / list.length}%"></i></div><div class="chips">${chips}</div></div>`;
  }).join('');

  // the exam card looks like the other two; a running or last exam is one extra line
  const examStatus = exam.running ? t('home.exam.running', exam.current.level, exam.state.points, formatClock(exam.remaining()))
    : best === null ? '' : t('home.exam.last', history[0].points, max);
  const examMore = t(exam.running ? 'home.continueExam' : best === null ? 'home.exam.go' : 'report.again');

  $('#home').innerHTML = `
    <div class="home-inner">
      <section class="hero">
        <div>
          <span class="eyebrow">${icon('code', 13)}${t('home.eyebrow', exercises.length)}</span>
          <h1>${t('home.h1')}</h1>
          <p class="lead">${t('home.lead', exercises.length)}</p>
          <div class="hero-buttons">
            <a class="btn primary big" href="#treino/${trainEx.id}">${t(done ? 'home.continueTrain' : 'home.startTrain')}${icon('arrow', 15)}</a>
            <a class="btn big" href="#exame">${icon('timer', 15)}${t(exam.running ? 'home.continueExam' : 'home.examMode')}</a>
          </div>
        </div>
        <div class="mock" aria-hidden="true">
          <div class="mock-bar"><i></i><i></i><i></i><span>~/rendu/first_word</span></div>
<pre><span class="p">$</span> gcc -Wall -Wextra -Werror first_word.c
<span class="p">$</span> ./a.out "  hello world" | cat -e
hello$
<span class="p">$</span> grademe
<span class="d">== grademe: first_word ==</span>
<span class="g">✓</span> ${t('sh.test', 1)} <span class="d">"FOR PONY"</span>
<span class="g">✓</span> ${t('sh.test', 2)} <span class="d">"this    ...  is sparta"</span>
<span class="g">✓</span> ${t('sh.test', 3)} <span class="d">"   "</span>
<span class="g">✓</span> ${t('sh.test', 11)} <span class="c">${t('sh.random')}</span> <span class="d">"Xq 9a:b"</span>
<span class="g">SUCCESS</span> — ${t('sh.okTests', 25, 25)}</pre>
        </div>
      </section>

      ${fresh ? `<section class="start-here">
        <span class="icon-box">${icon('route', 22)}</span>
        <div><h2>${t('home.start.title')}</h2><p>${t('home.start.text')}</p></div>
        <div class="start-buttons"><a class="btn primary big" href="#trilha">${t('home.start.trail')}${icon('arrow', 15)}</a>
          <a class="link" href="#treino/${trainEx.id}">${t('home.start.skip')}</a></div>
      </section>` : `<section class="stats">
        <div class="stat"><div class="label">${icon('check', 14)}${t('home.stat.passed')}</div>
          <div class="value">${done}<small> / ${exercises.length}</small></div>
          <div class="bar"><i style="width:${(100 * done) / exercises.length}%"></i></div></div>
        <div class="stat"><div class="label">${icon('history', 14)}${t('home.stat.exams')}</div>
          <div class="value">${history.length}</div></div>
        <div class="stat"><div class="label">${icon('trophy', 14)}${t('home.stat.best')}</div>
          <div class="value">${best ?? '—'}${best === null ? '' : `<small> / ${max}</small>`}</div></div>
      </section>`}

      <section class="features">
        <a class="feature" href="#treino/${trainEx.id}">
          <span class="icon-box">${icon('code', 19)}</span>
          <h2>${t('home.train.title')}</h2>
          <p>${t('home.train.text')}</p>
          <span class="more">${t('home.train.more')}${icon('arrow', 14)}</span>
        </a>
        <a class="feature" href="#aprender/${trainEx.id}">
          <span class="icon-box">${icon('book', 19)}</span>
          <h2>${t('home.learn.title')}</h2>
          <p>${t('home.learn.text')}</p>
          <span class="more">${t('home.learn.more')}${icon('arrow', 14)}</span>
        </a>
        <a class="feature trail-card" href="#trilha">
          <span class="icon-box">${icon('route', 19)}</span>
          <h2>${t('home.trail.title')}</h2>
          <p>${t('home.trail.text')}</p>
          <p class="exam-status">${t('home.trail.progress', trailProgress().done, trailProgress().total)}</p>
          <span class="more">${t('home.trail.more')}${icon('arrow', 14)}</span>
        </a>
        <a class="feature" href="#exame">
          <span class="icon-box">${icon('timer', 19)}</span>
          <h2>${t('exam.title')}</h2>
          <p>${t('home.exam.text', EXAM_MS / 3_600_000, LEVELS.length, POINTS, PENALTY_MIN.slice(0, -1), PENALTY_MIN.at(-1))}</p>
          ${examStatus ? `<p class="exam-status">${examStatus}</p>` : ''}
          <span class="more">${examMore}${icon('arrow', 14)}</span>
        </a>
      </section>

      ${activityHtml()}

      <section class="block">
        <div class="section-head"><h2>${icon('layers', 19)}${t('home.progress')}</h2><span>${t('home.progressCount', done, exercises.length)}</span></div>
        <div class="levels-grid">${levels}</div>
      </section>

      ${reviewHtml()}
      ${historyHtml()}

      <section class="block data">
        <div class="section-head"><h2>${icon('database', 19)}${t('home.data')}</h2></div>
        <div class="panel pad data-row">
          <p>${t('home.dataText')}</p>
          <div class="hero-buttons">
            <button class="btn" id="export">${icon('download', 14)}${t('home.export')}</button>
            <button class="btn" id="import">${icon('upload', 14)}${t('home.import')}</button>
            <input type="file" id="import-file" accept="application/json,.json" hidden />
          </div>
        </div>
      </section>

      <footer class="home-foot">${icon('wifiOff', 14)}${t('home.foot')}</footer>
      <p class="home-legal">${t('home.legal')}</p>
    </div>`;
  // on narrow screens the heatmap scrolls: start at the most recent weeks
  const heat = $('.heat-scroll');
  if (heat) heat.scrollLeft = heat.scrollWidth;
}

// ---------- activity ----------
// grademe runs per local day: activity = { 'YYYY-MM-DD': [runs, passes] }.
// Older days are rebuilt once from dates kept elsewhere (passes, traces, exams).
const dayKey = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function loadActivity() {
  let act = store.get('activity');
  if (act) return act;
  act = {};
  const add = (ms, ok) => { const k = dayKey(ms); act[k] ??= [0, 0]; act[k][0]++; if (ok) act[k][1]++; };
  for (const e of exercises) { const r = reviewOf(e.id); if (r?.at) add(r.at, true); }
  for (const tr of loadTraces()) if (tr.at) add(tr.at, false);
  for (const x of examHistory()) if (x.at) add(x.at, x.log.some((e) => e.passed));
  store.set('activity', act);
  return act;
}
function recordActivity(ok) {
  const act = loadActivity();
  const k = dayKey(Date.now());
  act[k] ??= [0, 0];
  act[k][0]++;
  if (ok) act[k][1]++;
  store.set('activity', act);
}
function streaks(act) {
  const has = (ms) => (act[dayKey(ms)]?.[0] ?? 0) > 0;
  // today not practised yet does not break the streak
  let d = has(Date.now()) ? Date.now() : Date.now() - DAY;
  let current = 0;
  while (has(d)) { current++; d -= DAY; }
  const days = Object.keys(act).filter((k) => act[k][0] > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const k of days) {
    const ms = new Date(`${k}T12:00`).getTime();
    run = prev !== null && Math.round((ms - prev) / DAY) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = ms;
  }
  return { current, best, days: days.length };
}
function activityHtml() {
  const WEEKS = matchMedia('(max-width: 900px)').matches ? 26 : 52;
  const act = loadActivity();
  const total = Object.values(act).reduce((a, [r, p]) => [a[0] + r, a[1] + p], [0, 0]);
  if (!total[0]) return '';
  const { current, best, days } = streaks(act);
  // heatmap: columns are weeks (Monday first), the last one is this week
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const start = new Date(today); start.setDate(start.getDate() - ((today.getDay() + 6) % 7) - (WEEKS - 1) * 7);
  const max = Math.max(1, ...Object.values(act).map(([r]) => r));
  const level = (r) => (!r ? 0 : Math.min(4, Math.ceil((4 * r) / max)));
  const loc = lang === 'pt' ? 'pt-PT' : 'en-GB';
  let cells = '';
  let months = '';
  for (let w = 0; w < WEEKS; w++) {
    const first = new Date(start); first.setDate(first.getDate() + w * 7);
    if (first.getDate() <= 7 && w < WEEKS - 2) months += `<span style="grid-column:${w + 1}">${first.toLocaleDateString(loc, { month: 'short' }).replace('.', '')}</span>`;
    for (let d = 0; d < 7; d++) {
      const day = new Date(first); day.setDate(day.getDate() + d);
      if (day > today) continue;
      const [r, p] = act[dayKey(day.getTime())] ?? [0, 0];
      const label = `${day.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' })}: ${t('act.cell', r, p)}`;
      cells += `<i class="l${level(r)}" style="grid-area:${d + 1}/${w + 1}" data-tip="${label}" aria-label="${label}"></i>`;
    }
  }
  const legend = [0, 1, 2, 3, 4].map((l) => `<i class="l${l}"></i>`).join('');
  return `<section class="block activity"><div class="section-head"><h2>${icon('activity', 19)}${t('act.title')}</h2><span>${t('act.sub', WEEKS)}</span></div>
    <div class="act-stats">
      <div class="stat"><div class="label">${t('act.streak')}</div><div class="value">${current}<small> ${t('act.days', current)}</small></div><div class="sub">${t('act.best', best)}</div></div>
      <div class="stat"><div class="label">${t('act.daysTotal')}</div><div class="value">${days}</div><div class="sub">${t('act.runs', total[0])}</div></div>
      <div class="stat"><div class="label">${t('act.rate')}</div><div class="value">${Math.round((100 * total[1]) / total[0])}<small>%</small></div><div class="sub">${t('act.rateSub', total[1], total[0])}</div></div>
    </div>
    <div class="panel pad heat-wrap">
      <div class="heat-scroll"><div class="heat-months" style="--weeks:${WEEKS}">${months}</div>
      <div class="heat" role="img" aria-label="${t('act.title')}" style="--weeks:${WEEKS}">${cells}</div></div>
      <div class="heat-legend"><span>${t('act.less')}</span>${legend}<span>${t('act.more')}</span></div>
    </div>
    ${examChartHtml()}
  </section>`;
}
// exam scores, oldest to newest, when there are at least two exams
function examChartHtml() {
  const list = examHistory().slice(0, 30).reverse();
  if (list.length < 2) return '';
  const maxPts = POINTS * LEVELS.length;
  const narrow = matchMedia('(max-width: 600px)').matches; // a narrower drawing keeps the text readable on phones
  const W = narrow ? 360 : 640, H = narrow ? 190 : 170, L = 34, R = 12, T = 12, B = 24;
  const x = (i) => L + (i * (W - L - R)) / (list.length - 1);
  const y = (v) => T + (1 - v / maxPts) * (H - T - B);
  const loc = lang === 'pt' ? 'pt-PT' : 'en-GB';
  const ticks = [0, maxPts / 2, maxPts].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const path = list.map((e, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(e.points).toFixed(1)}`).join(' ');
  const dots = list.map((e, i) => {
    const tip = `${new Date(e.at).toLocaleDateString(loc, { day: 'numeric', month: 'short' })}: ${e.points} / ${maxPts}`;
    return `<g class="pt" data-tip="${tip}"><circle cx="${x(i)}" cy="${y(e.points)}" r="12" class="hit"/><circle cx="${x(i)}" cy="${y(e.points)}" r="4.5" class="dot"/></g>`;
  }).join('');
  return `<div class="panel pad exam-chart"><div class="chart-title">${t('act.examChart')}</div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('act.examChart')}">${ticks}<path d="${path}" class="line"/>${dots}
    <text x="${L}" y="${H - 4}">${t('act.first')}</text><text x="${W - R}" y="${H - 4}" text-anchor="end">${t('act.last')}</text></svg></div>`;
}
// one floating tooltip for the heatmap cells and the chart points
const tip = document.createElement('div');
tip.className = 'chart-tip';
tip.hidden = true;
document.body.append(tip);
$('#home').addEventListener('pointerover', (e) => {
  const el = e.target.closest('[data-tip]');
  if (!el) { tip.hidden = true; return; }
  tip.textContent = el.dataset.tip;
  tip.hidden = false;
  const r = el.getBoundingClientRect();
  const w = tip.offsetWidth;
  tip.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`;
  tip.style.top = `${r.top - tip.offsetHeight - 8}px`;
});
$('#home').addEventListener('pointerleave', () => { tip.hidden = true; });
addEventListener('scroll', () => { tip.hidden = true; }, true);

/** Exercises due for review, and the ones failed most often (in practice and in exams). */
function reviewHtml() {
  const now = Date.now();
  const due = exercises.filter((e) => reviewDue(e.id, now)).sort((a, b) => reviewOf(a.id).at - reviewOf(b.id).at).slice(0, 12);
  const fails = Object.fromEntries(exercises.map((e) => [e.id, store.get(`fails:${e.id}`, 0)]));
  for (const exam of examHistory()) for (const e of exam.log) if (fails[e.id] !== undefined) fails[e.id] += e.fails;
  const top = exercises.filter((e) => fails[e.id] > 0).sort((a, b) => fails[b.id] - fails[a.id]).slice(0, 10);
  const parts = [];
  if (due.length) {
    const chips = due.map((e) => `<a class="chip" href="#treino/${e.id}">${e.id} <small>${t('home.ago', Math.floor((now - reviewOf(e.id).at) / DAY))}</small></a>`).join('');
    parts.push(`<section class="block recall"><div class="section-head"><h2>${icon('repeat', 19)}${t('home.recall')}</h2><span>${t('home.recallText')}</span></div>
    <div class="panel pad"><div class="chips">${chips}</div></div></section>`);
  }
  if (top.length) {
    const chips = top.map((e) => `<a class="chip ${store.get(`done:${e.id}`) ? 'done' : ''}" href="#treino/${e.id}">${e.id} <small>${t('home.fails', fails[e.id])}</small></a>`).join('');
    parts.push(`<section class="block review"><div class="section-head"><h2>${icon('target', 19)}${t('home.mostFailed')}</h2><span>${t('home.reviewText')}</span></div>
    <div class="panel pad"><div class="chips">${chips}</div></div></section>`);
  }
  return parts.join('');
}

function historyHtml() {
  const list = examHistory();
  if (!list.length) return '';
  const date = (ms) => new Date(ms).toLocaleString(lang === 'pt' ? 'pt-PT' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  const rows = list.slice(0, 20).map((x) => `<tr>
    <td>${date(x.at)}</td><td><b>${x.points}</b> / ${POINTS * LEVELS.length}</td><td>${formatDuration(x.usedMs)}</td>
    <td>${x.log.map((e) => `<span class="${e.passed ? 'ok' : 'ko'}">${e.passed ? '✓' : '✗'} ${e.id}</span>`).join(' · ')}</td></tr>`).join('');
  const best = Math.max(...list.map((x) => x.points));
  return `<section class="block history"><div class="section-head"><h2>${icon('history', 19)}${t('home.history')}</h2>
    <span>${t('home.historySummary', list.length, best)}</span></div>
    <div class="panel"><div class="table-wrap"><table class="report"><tr>${t('home.historyCols').map((c) => `<th>${c}</th>`).join('')}</tr>${rows}</table></div></div></section>`;
}

// ---------- export / import ----------
const OUR_KEY = /^(app|current|vim|lang|theme|settings|subjectLang|exam|examHistory|traces|activity|pane:side|pane:term|trun)$|^(code|examcode|done|fails|best|rev|passes|trail|trailex|tcode|tecode|trcode|tfail|texam|tunit):/;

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

// ---------- compiler errors in the editor ----------
// After each gcc / grademe the compiler's messages about the exercise's file are shown on
// their lines (underline, a mark in the gutter, the message on hover). Editing a line
// removes its marks; the next compile replaces them all.
const DIAG = /^(?:\.\/)?([^\s:]+):(\d+):(\d+): (fatal error|error|warning): (.*)$/;
function showDiagnostics(stderr) {
  const ex = currentExercise();
  if (ex.lobby) return;
  const doc = editor.state.doc;
  const found = [];
  for (const raw of stderr.replace(/\x1b\[[0-9;]*m/g, '').split('\n')) {
    const m = raw.match(DIAG);
    if (!m || m[1] !== ex.file || +m[2] < 1 || +m[2] > doc.lines) continue;
    const line = doc.line(+m[2]);
    // past the end of the line (a missing ;) marks its last character instead
    const from = Math.max(Math.min(line.from + +m[3] - 1, line.to - 1), line.from);
    const word = /^\w+/.exec(line.text.slice(from - line.from))?.[0].length || 1;
    found.push({
      from,
      to: Math.min(from + word, line.to),
      severity: m[4] === 'warning' ? 'warning' : 'error',
      message: m[5].replace(/\s*\[-W[^\]]*\]$/, ''),
    });
  }
  editor.dispatch(setDiagnostics(editor.state, found));
  diagLive = found.length > 0;
}
function dropEditedDiagnostics(tr) {
  if (!tr.docChanged || !diagnosticCount(tr.startState)) return null;
  const doc = tr.newDoc;
  const edited = new Set();
  tr.changes.iterChangedRanges((fromA, toA, fromB, toB) => {
    for (let n = doc.lineAt(fromB).number; n <= doc.lineAt(toB).number; n++) edited.add(n);
  });
  const all = [];
  forEachDiagnostic(tr.startState, (d, from, to) => {
    const a = tr.changes.mapPos(from, 1);
    all.push({ ...d, from: a, to: Math.max(a, tr.changes.mapPos(to, -1)) });
  });
  const keep = all.filter((d) => !edited.has(doc.lineAt(d.from).number));
  if (keep.length === all.length) return null;
  // the field already exists (there were marks), so this is just the effect, read in the new document
  return { effects: setDiagnostics(tr.startState, keep).effects };
}

// While the last compile found problems, the code is checked again (quietly, with the same
// flags) each time you stop typing, so marks for errors you fixed elsewhere go away and new
// ones show up, without having to run gcc again.
let diagLive = false;
let recheckTimer = 0;
function scheduleRecheck() {
  clearTimeout(recheckTimer);
  recheckTimer = setTimeout(async () => {
    const doc = editor.state.doc;
    const stderr = await shell.recheck();
    // edited again meanwhile: that edit scheduled its own check
    if (stderr !== null && editor.state.doc === doc) showDiagnostics(stderr);
  }, 600);
}
function stopRecheck() {
  diagLive = false;
  clearTimeout(recheckTimer);
}

// ---------- formatting ----------
// grademe re-indents the code first (src/reindent.js): only the lines whose indentation
// changes are touched, so the cursor stays put, and Ctrl+Z undoes it in one step.
function formatCode() {
  if (currentExercise().lobby || editor.state.readOnly) return;
  const doc = editor.state.doc;
  const lines = reindent(doc.toString()).split('\n');
  const changes = [];
  for (let i = 0; i < lines.length && i < doc.lines; i++) {
    const line = doc.line(i + 1);
    if (line.text !== lines[i]) changes.push({ from: line.from, to: line.to, insert: lines[i] });
  }
  if (changes.length) editor.dispatch({ changes, userEvent: 'format' });
}

// Phones have no Tab key and the symbols of C are a few screens away on their keyboards:
// a row of keys above the editor (shown on touch screens only, see the CSS).
const KEYS = ['⇥', '⇤', '{', '}', '(', ')', '[', ']', ';', '"', "'", '*', '&', '=', '<', '>', '!', '|', '+', '-', '_', '\\', '%', ','];
$('#keybar').innerHTML = KEYS.map((k) => `<button type="button" data-k="${k.replace('"', '&quot;')}">${k}</button>`).join('');
// pointerdown is cancelled so the editor keeps the focus (and the phone keyboard stays open)
$('#keybar').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
$('#keybar').addEventListener('click', (e) => {
  const k = e.target.closest('button')?.dataset.k;
  if (!k || editor.state.readOnly) return;
  if (k === '⇥') indentMore(editor);
  else if (k === '⇤') indentLess(editor);
  else editor.dispatch(editor.state.replaceSelection(k), { scrollIntoView: true, userEvent: 'input.type' });
  editor.focus();
});

// ---------- resizable panes ----------
// Two drag handles (desktop only): subject | editor, and editor / terminal.
// Sizes are kept in pixels and clamped so no pane gets too small to use.
const PANES = {
  side: { el: '#gutter-side', key: 'pane:side', prop: '--side-w', min: 300, minRest: 420 },
  term: { el: '#gutter-term', key: 'pane:term', prop: '--term-h', min: 90, minRest: 140 },
};
function paneLimit(which) {
  if (which === 'side') return $('main').clientWidth - PANES.side.minRest;
  return $('.work').clientHeight - $('.toolbar').offsetHeight - PANES.term.minRest;
}
function setPane(which, px, save) {
  const p = PANES[which];
  const max = paneLimit(which);
  if (px == null || max <= p.min) { $(which === 'side' ? 'main' : '.work').style.removeProperty(p.prop); return; }
  px = Math.round(Math.max(p.min, Math.min(max, px)));
  $(which === 'side' ? 'main' : '.work').style.setProperty(p.prop, `${px}px`);
  if (save) store.set(p.key, px);
}
function applyPaneSizes() {
  if (matchMedia('(max-width: 900px)').matches) return;
  for (const which of Object.keys(PANES)) {
    const px = store.get(PANES[which].key);
    if (px != null) setPane(which, px, false);
  }
}
function currentPane(which) {
  return which === 'side' ? $('#side').getBoundingClientRect().width : $('.term-wrap').getBoundingClientRect().height;
}
for (const which of Object.keys(PANES)) {
  const g = $(PANES[which].el);
  const col = which === 'side';
  const at = (e) => (col ? e.clientX - $('main').getBoundingClientRect().left : $('.work').getBoundingClientRect().bottom - e.clientY);
  g.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    g.setPointerCapture(e.pointerId);
    g.classList.add('dragging');
    document.body.classList.add('resizing', col ? 'col' : 'row');
  });
  g.addEventListener('pointermove', (e) => {
    if (g.hasPointerCapture(e.pointerId)) setPane(which, at(e), false);
  });
  const end = (e) => {
    if (!g.classList.contains('dragging')) return;
    g.classList.remove('dragging');
    document.body.classList.remove('resizing', 'col', 'row');
    store.set(PANES[which].key, Math.round(currentPane(which)));
  };
  g.addEventListener('pointerup', end);
  g.addEventListener('lostpointercapture', end);
  g.addEventListener('dblclick', () => {
    localStorage.removeItem(PANES[which].key);
    setPane(which, null, false);
  });
  g.addEventListener('keydown', (e) => {
    const keys = col ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: 1, ArrowDown: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    setPane(which, currentPane(which) + keys[e.key] * (e.shiftKey ? 80 : 20), true);
  });
}
window.addEventListener('resize', applyPaneSizes);

// ---------- language ----------
function renderStaticText() {
  $('a.brand').title = t('nav.home');
  document.querySelectorAll('.sw').forEach((b) => { b.textContent = t(`nav.${b.dataset.app}`); });
  document.querySelectorAll('.tab').forEach((b) => { b.innerHTML = b.dataset.mode === 'learn' ? `${icon('bulb', 15)}<span class="full">${t('tab.learn')}</span><span class="short">${t('tab.learnShort')}</span>` : t(`tab.${b.dataset.mode}`); });
  for (const [id, k] of [['#gutter-side', 'split.side'], ['#gutter-term', 'split.term']]) { $(id).title = t(k); $(id).setAttribute('aria-label', t(k)); }
  $('#vim').title = t('btn.vim.title');
  $('#reset').innerHTML = `${icon('reset', 13)}<span>${t('btn.reset')}</span>`;
  $('#reset').title = t('btn.reset.title');
  $('#random').innerHTML = `${icon('dice', 15)}<span>${t('btn.random')}</span>`;
  $('#random').title = t('btn.random.title');
  renderNextButton();
  $('#grade').innerHTML = `${icon('play', 12)}grademe`;
  $('#grade').title = t('btn.grade.title', isMac ? '⌘+Enter' : 'Ctrl+Enter');
  $('#term-head').innerHTML = `${icon('terminal', 13)}${t('term.title')}<span class="hint">help · gcc · ./a.out · examshell · grademe</span>`;
  renderThemeButton();
  renderTraceButton();
  $('#settings').innerHTML = icon('settings', 16);
  $('#settings').title = t('set.open');
  $('#settings').setAttribute('aria-label', t('set.open'));
  $('#settings-title').innerHTML = `${icon('settings', 16)}${t('set.title')}`;
  $('#settings-close').innerHTML = `${icon('x', 13)}${t('trace.close')}`;
  if ($('#settings-dialog').open) renderSettings();
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
}
document.querySelectorAll('.lang button').forEach((b) => { b.onclick = () => setLang(b.dataset.lang); });
onLangChange(() => {
  renderStaticText();
  renderStatus();
  if (view === 'home') renderHome();
  else if (view === 'trail') route();
  else { renderSelect(); renderSide(); renderExamBar(); if (currentExercise().lobby) openCurrent(); }
  announce(`${ANSI.dim}${t('term.lang')}${ANSI.reset}`);
});

$('#home').addEventListener('click', (e) => { if (e.target.closest('a')) window.scrollTo(0, 0); });
initTrail({ extensions: codeExtensions, theme: () => EDITOR_THEMES[editorThemeKey(theme)] });

setInterval(() => {
  tickTimer();
  checkClock();
  if (view === 'work' && app === 'exam') renderExamBar();
}, 1000);

// ---------- settings ----------
// Font size (editor and terminal) and the editor helpers, each of which can be turned off.
let editorShown = null; // the editor theme in use
function applySettings() {
  document.documentElement.style.setProperty('--editor-fs', `${settings.font + 0.5}px`);
  editor.requestMeasure();
  if (term.options.fontSize !== settings.font) { term.options.fontSize = settings.font; sizeTerm(); }
  const ek = editorThemeKey(theme);
  if (editorShown !== ek) { editorShown = ek; editor.dispatch({ effects: themeComp.reconfigure(EDITOR_THEMES[ek]) }); trailTheme(); }
  term.options.theme = termTheme(theme);
  // the terminal pane takes the terminal's background
  $('.term-wrap').style.setProperty('--term-bg', settings.term === 'site' ? '' : termTheme(theme).background);
  $('.term-wrap').dataset.termTheme = settings.term;
  document.body.classList.toggle('no-keybar', !settings.keybar);
  if (!settings.marks) { stopRecheck(); if (diagnosticCount(editor.state)) editor.dispatch(setDiagnostics(editor.state, [])); }
  if (!settings.recheck) clearTimeout(recheckTimer);
}
function saveSettings() {
  const changed = Object.fromEntries(Object.entries(settings).filter(([k, v]) => SETTINGS[k] !== v));
  store.set('settings', changed);
  applySettings();
}
function renderSettings() {
  const toggle = (key, disabled = false) => `
    <label class="set-row ${disabled ? 'off' : ''}">
      <span><b>${t(`set.${key}`)}</b><small>${t(`set.${key}Sub`)}</small></span>
      <input type="checkbox" class="set-switch" data-key="${key}" ${settings[key] ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
    </label>`;
  $('#settings-body').innerHTML = `
    <section class="set-group">
      <h3>${t('set.text')}</h3>
      <label class="set-row" for="set-font"><span><b>${t('set.font')}</b><small>${t('set.fontSub')}</small></span></label>
      <div class="set-font">
        <input type="range" id="set-font" min="11" max="20" step="1" value="${settings.font}">
        <output id="set-font-val">${settings.font} px</output>
      </div>
      <div class="set-sample" style="font-size:${settings.font + 0.5}px">write(1, "<b class="esc">\\n</b>", 1);</div>
    </section>
    <section class="set-group">
      <h3>${t('set.editor')}</h3>
      <div class="set-terms" role="radiogroup" aria-label="${t('set.editor')}">
        ${EDITOR_CHOICES.map((k) => {
          const c = EDITOR_PALETTES[k === 'site' ? (theme === 'light' ? 'light' : 'dark') : k];
          return `<button type="button" class="set-term ${settings.editor === k ? 'on' : ''}" role="radio" aria-checked="${settings.editor === k}" data-editor="${k}">
            <span class="set-term-prev" style="background:${c.bg};color:${c.fg}"><span style="color:${c.type}">int</span> <span style="color:${c.fn}">main</span>(<span style="color:${c.type}">void</span>)<br><span style="color:${c.kw}">return</span> <span style="color:${c.str}">"a<b style="color:${c.esc}${c.escExtra?.textDecoration ? `;text-decoration:${c.escExtra.textDecoration};text-underline-offset:2px` : ''}${c.escExtra?.textShadow ? `;text-shadow:${c.escExtra.textShadow}` : ''}">\\n</b>"</span>;</span>
            <span class="set-term-name">${t(`set.ed.${k}`)}</span>
          </button>`;
        }).join('')}
      </div>
    </section>
    <section class="set-group">
      <h3>${t('set.terminal')}</h3>
      <div class="set-terms" role="radiogroup" aria-label="${t('set.terminal')}">
        ${TERM_CHOICES.map((k) => {
          const th = TERM_THEMES[k === 'site' ? theme : k];
          return `<button type="button" class="set-term ${settings.term === k ? 'on' : ''}" role="radio" aria-checked="${settings.term === k}" data-term="${k}">
            <span class="set-term-prev" style="background:${th.background};color:${th.foreground}"><span style="color:${th.green}">$&gt;</span> gcc<br><span style="color:${th.red}">error</span></span>
            <span class="set-term-name">${t(`set.term.${k}`)}</span>
          </button>`;
        }).join('')}
      </div>
    </section>
    <section class="set-group">
      <h3>${t('set.helpers')}</h3>
      ${toggle('format')}
      ${toggle('marks')}
      ${toggle('recheck', !settings.marks)}
      ${toggle('keybar')}
    </section>
    <div class="set-foot"><span>${t('set.note')}</span><button class="btn ghost small" id="set-reset" type="button">${icon('reset', 13)}${t('set.reset')}</button></div>`;
}
$('#settings').onclick = () => { renderSettings(); $('#settings-dialog').showModal(); };
$('#settings-close').onclick = () => $('#settings-dialog').close();
$('#settings-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('#settings-body').addEventListener('input', (e) => {
  if (e.target.id !== 'set-font') return;
  settings.font = Number(e.target.value);
  $('#set-font-val').textContent = `${settings.font} px`;
  $('.set-sample').style.fontSize = `${settings.font + 0.5}px`;
  saveSettings();
});
$('#settings-body').addEventListener('change', (e) => {
  const key = e.target.dataset?.key;
  if (!key) return;
  settings[key] = e.target.checked;
  saveSettings();
  if (key === 'marks') renderSettings(); // the re-check needs the marks
});
$('#settings-body').addEventListener('click', (e) => {
  const pick = e.target.closest('.set-term');
  if (pick) {
    const key = pick.dataset.editor ? 'editor' : 'term';
    settings[key] = pick.dataset[key];
    saveSettings();
    renderSettings();
    $(`.set-term[data-${key}="${settings[key]}"]`).focus();
    return;
  }
  if (!e.target.closest('#set-reset')) return;
  Object.assign(settings, SETTINGS);
  saveSettings();
  renderSettings();
});

// ---------- boot ----------
let compilerPct = 0;
function renderStatus() {
  const text = compilerPct >= 100 ? t('status.ready') : compilerPct ? t('status.loadingPct', compilerPct) : t('status.loading');
  const short = compilerPct >= 100 ? t('status.readyShort') : compilerPct ? `${compilerPct}%` : '…';
  $('#status').innerHTML = `<span class="txt">${text}</span><span class="short">${short}</span>`;
  $('#status').dataset.state = compilerPct >= 100 ? 'ready' : 'loading';
  $('#status').title = text;
}
onCompilerProgress((pct) => { compilerPct = pct; renderStatus(); });
renderStatus();
warmUp().then(() => { compilerPct = 100; renderStatus(); });
watchCodeBlocks();
renderStaticText();
applySettings();

// Keep the site and the compiler in the browser (see src/sw.template.js). Only in the built site.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

term.write(t('term.banner').join('\n') + '\n\n');
route();
checkClock();
// fetch the steps once the page has settled, so "learn step by step" opens at once later
setTimeout(() => loadSteps(), 3000);
if (announcedApp === null) shell.prompt();
