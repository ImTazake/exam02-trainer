// The concepts trail page (#trilha, #trilha/<lesson>): a path through the exam's
// exercises with a small lesson and a mini-challenge before each one, and checkpoint
// tests that mix what was learned so far.
import { EditorView } from 'codemirror';
import { EditorState, Compartment, Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { t, lang } from './i18n.js';
import { icon } from './icons.js';
import { compile, runCollect } from './toolchain.js';
import { byId } from './exercises/index.js';
import { LESSONS, TRAIL, LESSON_ORDER } from './trail/lessons.js';
import { RATINGS } from './trail/ratings.js';

const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const L = (o) => (o ? o[lang] ?? o.pt : '');
const isDone = (id) => !!store.get(`trail:${id}`);

let opts = { extensions: [], theme: () => [] }; // from main.js
const themeComp = new Compartment();
let editor = null;
let current = null; // the lesson on screen
let checking = false;

export function initTrail(o) { opts = o; }
/** Called by the settings when the editor theme changes. */
export function trailTheme() { editor?.dispatch({ effects: themeComp.reconfigure(opts.theme()) }); }
export const trailProgress = () => ({ done: LESSON_ORDER.filter(isDone).length, total: LESSON_ORDER.length });
export const nextLesson = () => LESSON_ORDER.find((id) => !isDone(id)) ?? LESSON_ORDER[0];

/** Difficulty (1 to 5 dots) and kind of thinking: math, logic or both. */
export function rateHtml(rate, { kind = true } = {}) {
  if (!rate) return '';
  const [d, k] = rate;
  const dots = [1, 2, 3, 4, 5].map((i) => `<i class="${i <= d ? 'on' : ''}"></i>`).join('');
  const kinds = (k === 'both' ? ['math', 'logic'] : [k]).map((x) => icon(x === 'math' ? 'sigma' : 'puzzle', 12)).join('');
  return `<span class="rate d${d}" title="${t('trail.diff', d)}"><span class="dots">${dots}</span>${t(`trail.d${d}`)}</span>`
    + (kind ? `<span class="kind kind-${k}" title="${t(`trail.k.${k}Sub`)}">${kinds}${t(`trail.k.${k}`)}</span>` : '');
}
export const exerciseRate = (id) => RATINGS[id];

// the function the person writes, from the starter (for the file name)
const fnName = (lesson) => lesson.starter.match(/^\w[\w\s*]*?\**(\w+)\(/m)?.[1] ?? 'main';
const fileOf = (lesson) => (lesson.kind === 'function' ? `${fnName(lesson)}.c` : 'main.c');

export function renderTrail(root, id) {
  editor?.destroy();
  editor = null;
  current = LESSONS[id] ? id : null;
  root.innerHTML = current ? lessonHtml(current) : overviewHtml();
  if (current) mountEditor(root);
  window.scrollTo(0, 0);
}

// ---------- overview ----------
function overviewHtml() {
  const { done, total } = trailProgress();
  const next = nextLesson();
  let n = 0;
  const levels = TRAIL.map(({ level, steps }) => {
    const items = steps.map((s) => {
      if (s.startsWith('#')) {
        const ex = s.slice(1);
        const passed = store.get(`done:${ex}`);
        return `<li class="node goal ${passed ? 'done' : ''}"><a href="#aprender/${ex}">
          <span class="dot">${icon(passed ? 'check' : 'flag', 15)}</span>
          <span class="txt"><small>${t('trail.canDo')}</small><b><code>${ex}</code></b><span class="rates">${rateHtml(RATINGS[ex])}</span></span></a></li>`;
      }
      const lesson = LESSONS[s];
      const ok = isDone(s);
      if (lesson.checkpoint) {
        return `<li class="node test ${ok ? 'done' : ''} ${s === next ? 'next' : ''}"><a href="#trilha/${s}">
          <span class="dot">${icon(ok ? 'check' : 'trophy', 20)}</span>
          <span class="txt"><small>${t('trail.test')}</small><b>${L(lesson.title)}</b><span class="rates">${rateHtml(lesson.rate)}</span></span></a></li>`;
      }
      n++;
      return `<li class="node lesson ${ok ? 'done' : ''} ${s === next ? 'next' : ''}"><a href="#trilha/${s}">
        <span class="dot">${ok ? icon('check', 15) : n}</span>
        <span class="txt"><b>${L(lesson.title)}</b><span class="rates">${rateHtml(lesson.rate)}</span></span></a></li>`;
    }).join('');
    const ids = steps.filter((s) => !s.startsWith('#'));
    const d = ids.filter(isDone).length;
    return `<section class="trail-level"><div class="section-head"><h2>${icon('layers', 19)}${t('level', level)}</h2><span>${d} / ${ids.length}</span></div>
      <ol class="path">${items}</ol></section>`;
  }).join('');
  return `<div class="trail-inner">
    <section class="trail-hero">
      <span class="eyebrow">${icon('route', 13)}${t('trail.eyebrow')}</span>
      <h1>${t('trail.h1')}</h1>
      <p class="lead">${t('trail.lead')}</p>
      <div class="trail-progress"><div class="bar"><i style="width:${(100 * done) / total}%"></i></div><span>${t('trail.progress', done, total)}</span></div>
      <div class="hero-buttons"><a class="btn primary big" href="#trilha/${next}">${t(done ? 'trail.continue' : 'trail.start')}${icon('arrow', 15)}</a></div>
      <div class="trail-legend">
        <span class="legend-rate">${rateHtml([1, 'logic'], { kind: false })}<span class="to">→</span>${rateHtml([5, 'logic'], { kind: false })}</span>
        <span class="legend-kind"><span class="kind kind-math">${icon('sigma', 12)}${t('trail.k.math')}</span><small>${t('trail.k.mathSub')}</small></span>
        <span class="legend-kind"><span class="kind kind-logic">${icon('puzzle', 12)}${t('trail.k.logic')}</span><small>${t('trail.k.logicSub')}</small></span>
      </div>
    </section>
    ${levels}
    <p class="trail-soon">${icon('bulb', 14)}${t('trail.soon')}</p>
  </div>`;
}

// ---------- lesson ----------
function lessonHtml(id) {
  const lesson = LESSONS[id];
  const i = LESSON_ORDER.indexOf(id);
  const prev = LESSON_ORDER[i - 1];
  const next = LESSON_ORDER[i + 1];
  const level = TRAIL.find((l) => l.steps.includes(id)).level;
  // the exercises this lesson leads to: the milestones right after it
  const steps = TRAIL.find((l) => l.steps.includes(id)).steps;
  const goals = [];
  for (let j = steps.indexOf(id) + 1; j < steps.length && steps[j].startsWith('#'); j++) goals.push(steps[j].slice(1));
  const uses = lesson.uses ? `<div class="uses"><b>${t('trail.uses')}</b>${lesson.uses.map((u) => `<a class="chip ${isDone(u) ? 'done' : ''}" href="#trilha/${u}">${L(LESSONS[u].title)}</a>`).join('')}</div>` : '';
  const goalsHtml = goals.length ? `<div class="goals">${icon('flag', 14)}<span>${t('trail.unlocks')} ${goals.map((g) => `<a href="#aprender/${g}"><code>${g}</code></a>`).join(', ')}</span></div>` : '';
  return `<div class="lesson-page ${lesson.checkpoint ? 'is-test' : ''}">
    <nav class="lesson-top">
      <a class="btn ghost small" href="#trilha">${icon('back', 14)}${t('trail.back')}</a>
      <div class="bar"><i style="width:${(100 * (i + 1)) / LESSON_ORDER.length}%"></i></div>
      <span class="count">${i + 1} / ${LESSON_ORDER.length}</span>
    </nav>
    <div class="lesson-grid">
      <article class="lesson-text">
        <span class="kicker">${lesson.checkpoint ? `${icon('trophy', 13)}${t('trail.test')}` : `${t('level', level)} · ${t('trail.lesson')}`}${isDone(id) ? `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>` : ''}</span>
        <h1>${L(lesson.title)}</h1>
        <div class="rates">${rateHtml(lesson.rate)}</div>
        <div class="lesson-body">${L(lesson.body)}</div>
        ${uses}
        <div class="task"><h3>${icon('target', 15)}${t('trail.task')}</h3><p>${L(lesson.task)}</p></div>
        ${goalsHtml}
      </article>
      <section class="lesson-work">
        <div class="toolbar">
          <div class="file-tab"><span class="filename">${fileOf(lesson)}</span></div>
          <span class="spacer"></span>
          <button class="btn ghost small" id="trail-reset">${icon('reset', 13)}<span>${t('btn.reset')}</span></button>
          <button class="btn primary" id="trail-check">${icon('play', 12)}${t('trail.check')}</button>
        </div>
        <div id="trail-editor" class="editor trail-editor"></div>
        <div id="trail-result" class="trail-result" aria-live="polite">${hintHtml(lesson)}</div>
        <div class="lesson-nav">
          ${prev ? `<a class="btn" href="#trilha/${prev}">${icon('back', 14)}${t('trail.prev')}</a>` : '<span></span>'}
          ${next ? `<a class="btn ${isDone(id) ? 'primary' : ''}" id="trail-next" href="#trilha/${next}">${t('trail.next')}${icon('arrow', 14)}</a>` : `<a class="btn" href="#trilha">${t('trail.back')}</a>`}
        </div>
      </section>
    </div>
  </div>`;
}

const hintHtml = (lesson) => `<p class="hint">${t(lesson.kind === 'function' ? 'trail.hintFn' : 'trail.hintProg', isMac() ? '⌘+Enter' : 'Ctrl+Enter')}</p>`;
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

function mountEditor(root) {
  const id = current;
  const lesson = LESSONS[id];
  editor = new EditorView({
    parent: root.querySelector('#trail-editor'),
    state: EditorState.create({
      doc: store.get(`tcode:${id}`, lesson.starter),
      extensions: [
        ...opts.extensions,
        themeComp.of(opts.theme()),
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { check(root); return true; } }])),
        EditorView.updateListener.of((u) => { if (u.docChanged) store.set(`tcode:${id}`, u.state.doc.toString()); }),
      ],
    }),
  });
  root.querySelector('#trail-check').onclick = () => check(root);
  root.querySelector('#trail-reset').onclick = () => {
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: lesson.starter } });
    localStorage.removeItem(`tcode:${id}`);
    root.querySelector('#trail-result').innerHTML = hintHtml(lesson);
    editor.focus();
  };
}

// output with visible spaces, tabs and line ends ($ like cat -e)
const shown = (s) => esc(s).replace(/ /g, '<span class="sp">·</span>').replace(/\t/g, '<span class="sp">→   </span>').replace(/\n/g, '<span class="nl">$</span>\n');
const argsShown = (args) => (args.length ? args.map((a) => `"${esc(a)}"`).join(' ') : `<i>${t('trail.noArgs')}</i>`);

async function check(root) {
  if (checking || !editor) return;
  const id = current;
  const lesson = LESSONS[id];
  const out = root.querySelector('#trail-result');
  const btn = root.querySelector('#trail-check');
  checking = true;
  btn.disabled = true;
  out.innerHTML = `<p class="hint">${t('trail.compiling')}</p>`;
  try {
    const file = fileOf(lesson);
    const files = { [file]: editor.state.doc.toString() };
    if (lesson.kind === 'function') files['main.c'] = lesson.testMain;
    const r = await compile(['clang', '-Wall', '-Wextra', '-Werror', '-Wno-deprecated-non-prototype', '-fsanitize=null', '-fsanitize-trap=null', ...Object.keys(files), '-o', 'a.out'], files);
    if (current !== id) return;
    if (r.code !== 0 || !r.produced?.['a.out']) {
      out.innerHTML = `<div class="verdict ko">${icon('x', 15)}${t('trail.noCompile')}</div><pre class="cc">${esc(r.stderr || '')}</pre>${solutionHtml(lesson)}`;
      return;
    }
    const rows = [];
    let passed = 0;
    for (const args of lesson.tests) {
      const exp = lesson.ref(args);
      const res = await runCollect(r.produced['a.out'], ['a.out', ...args], 2000);
      if (current !== id) return;
      const problem = res.status === 'timeout' ? t('sh.slow') : res.status === 'crash' ? t('trail.crash') : null;
      const ok = !problem && res.stdout === exp;
      if (ok) passed++;
      rows.push(`<li class="${ok ? 'ok' : 'ko'}"><span class="mark">${icon(ok ? 'check' : 'x', 13)}</span><span class="args">${argsShown(args)}</span>
        ${ok ? '' : `<div class="cmp"><span>${t('trail.expected')}</span><pre>${shown(exp)}</pre><span>${t('trail.got')}</span><pre>${problem ? `<b>${problem}</b>` : shown(res.stdout)}</pre></div>`}</li>`);
    }
    const all = passed === lesson.tests.length;
    if (all) {
      store.set(`trail:${id}`, Date.now());
      root.querySelector('#trail-next')?.classList.add('primary');
      root.querySelector('.kicker .badge') || root.querySelector('.kicker').insertAdjacentHTML('beforeend', `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>`);
    }
    const verdict = all
      ? `<div class="verdict ok">${icon('check', 15)}${t(lesson.checkpoint ? 'trail.testOk' : 'trail.ok')}</div>`
      : `<div class="verdict ko">${icon('x', 15)}${t('trail.ko', passed, lesson.tests.length)}</div>`;
    out.innerHTML = `${verdict}<ul class="tests">${rows.join('')}</ul>${solutionHtml(lesson, all)}`;
  } finally {
    checking = false;
    btn.disabled = false;
  }
}

// the reference solution, folded: after a failed try or once solved
const solutionHtml = (lesson, solved = false) => `<details class="fold"><summary>${icon('code', 14)} ${t(solved ? 'trail.compare' : 'trail.solution')}</summary><pre>${esc(lesson.solution)}</pre></details>`;
