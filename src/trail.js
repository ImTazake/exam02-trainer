// The concepts trail page (#trilha, #trilha/<lesson>): a path through the exam's
// exercises with a small lesson and a mini-challenge before each one, and checkpoint
// tests that mix what was learned so far.
import { EditorView } from 'codemirror';
import { EditorState, Compartment, Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { t, lang } from './i18n.js';
import { icon } from './icons.js';
import { compile, runCollect } from './toolchain.js';
import { toLP64 } from './lp64.js';
import { byId } from './exercises/index.js';
import { LESSONS, TRAIL, LESSON_ORDER, REQUIRED } from './trail/lessons.js';
import { RATINGS } from './trail/ratings.js';
import { examHistory } from './exam.js';

const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const L = (o) => (o ? o[lang] ?? o.pt : '');
const isDone = (id) => !!store.get(`trail:${id}`);
// an exam exercise passed in practice or in a mock exam
const exDone = (ex) => !!store.get(`done:${ex}`) || examHistory().some((x) => x.log?.some((e) => e.passed && e.id === ex));
// The exercises each required lesson leads to: the group of exercises right after the
// lessons since the previous group. Passing one of them outside the trail shows the
// lessons are known, so they count as done without their challenge.
const LEADS = {};
for (const u of TRAIL) {
  let run = [];
  u.steps.forEach((s, j) => {
    if (!s.startsWith('#')) { if (!LESSONS[s].optional) run.push(s); return; }
    if (u.steps[j - 1]?.startsWith('#')) return;
    const group = [];
    for (let k = j; k < u.steps.length && u.steps[k].startsWith('#'); k++) group.push(u.steps[k].slice(1));
    for (const id of run) LEADS[id] = group;
    run = [];
  });
}
// the exercise passed outside the trail that covers a lesson, if any
const coveredBy = (id) => (isDone(id) ? null : LEADS[id]?.find(exDone) ?? null);
const isKnown = (id) => isDone(id) || !!coveredBy(id);

let opts = { extensions: [], theme: () => [] }; // from main.js
const themeComp = new Compartment();
let editor = null;
let current = null; // the lesson on screen
let checking = false;

export function initTrail(o) { opts = o; }
/** Called by the settings when the editor theme changes. */
export function trailTheme() { editor?.dispatch({ effects: themeComp.reconfigure(opts.theme()) }); }
export const trailProgress = () => ({ done: REQUIRED.filter(isKnown).length, total: REQUIRED.length });
export const nextLesson = () => REQUIRED.find((id) => !isKnown(id)) ?? REQUIRED[0];
// an optional lesson with no challenge is only read
const readOnly = (l) => l.optional && !l.tests;
const unitOf = (id) => TRAIL.findIndex((u) => u.steps.includes(id));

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
  if (current && readOnly(LESSONS[current])) mountRead(root);
  else if (current) mountEditor(root);
  window.scrollTo(0, 0);
}

// ---------- overview ----------
// A winding path per unit (straight on phones): round lessons, diamond exercises,
// big trophy tests and small dashed optional lessons.
const ROW = 104; // px between stops (also in style.css)
const wave = (i) => Math.round(Math.sin(i * 0.8) * 100) / 100;

function stopHtml(step, i, next) {
  const x = wave(i);
  const side = x > 0.2 ? 'left' : 'right'; // the label goes on the roomier side
  const pos = `style="--x:${x}"`;
  if (step.startsWith('#')) {
    const ex = step.slice(1);
    const passed = exDone(ex);
    return `<li class="stop goal ${passed ? 'done' : ''} ${side}" ${pos}><a href="#aprender/${ex}">
      <span class="node"><span>${icon(passed ? 'check' : 'flag', 18)}</span></span>
      <span class="label"><small>${t('trail.exercise')} · ${t('level', byId[ex].level)}</small><b><code>${ex}</code></b><span class="rates">${rateHtml(RATINGS[ex])}</span></span></a></li>`;
  }
  const lesson = LESSONS[step];
  const ok = isKnown(step);
  const by = coveredBy(step);
  const kind = lesson.checkpoint ? 'test' : lesson.optional ? 'extra' : 'lesson';
  const glyph = ok ? icon('check', kind === 'test' ? 30 : 24)
    : kind === 'test' ? icon('trophy', 30) : kind === 'extra' ? icon(lesson.tests ? 'code' : 'book', 18) : icon(lesson.kind === 'program' ? 'terminal' : 'code', 22);
  const kicker = kind === 'test' ? `<small>${lesson.final ? t('trail.final') : t('trail.test')}</small>`
    : kind === 'extra' ? `<small>${t('trail.optional')}</small>` : '';
  return `<li class="stop ${kind} ${ok ? 'done' : ''} ${by ? 'known' : ''} ${step === next ? 'next' : ''} ${side}" ${pos}><a href="#trilha/${step}"${by ? ` title="${esc(t('trail.known', by))}"` : ''}>
    ${step === next ? `<span class="start">${t(trailProgress().done ? 'trail.here' : 'trail.go')}</span>` : ''}
    <span class="node"><span>${glyph}</span></span>
    <span class="label">${kicker}<b>${L(lesson.title)}</b><span class="rates">${rateHtml(lesson.rate)}</span></span></a></li>`;
}

// the line between the stops: x from -1 to 1 (scaled by CSS to the path's width), y in px
function pathSvg(steps) {
  const pts = steps.map((_, i) => [wave(i), i * ROW + ROW / 2]);
  const seg = (k) => {
    const [[x0, y0], [x1, y1]] = [pts[k], pts[k + 1]];
    return `M${x0} ${y0} C${x0} ${y0 + ROW / 2} ${x1} ${y1 - ROW / 2} ${x1} ${y1}`;
  };
  const done = (s) => (s.startsWith('#') ? exDone(s.slice(1)) : isKnown(s));
  const d = (filter) => pts.slice(0, -1).map((_, k) => (filter(k) ? seg(k) : '')).join(' ');
  return `<svg class="wire" viewBox="-1 0 2 ${steps.length * ROW}" preserveAspectRatio="none" aria-hidden="true" style="height:${steps.length * ROW}px">
    <path class="all" d="${d(() => true)}"/><path class="lit" d="${d((k) => done(steps[k]) && done(steps[k + 1]))}"/></svg>`;
}

function overviewHtml() {
  const { done, total } = trailProgress();
  const next = nextLesson();
  const tests = LESSON_ORDER.filter((id) => LESSONS[id].checkpoint);
  const extras = LESSON_ORDER.filter((id) => LESSONS[id].optional);
  const exs = TRAIL.flatMap((u) => u.steps.filter((s) => s.startsWith('#')));
  const units = TRAIL.map((u, n) => {
    const ids = u.steps.filter((s) => !s.startsWith('#') && !LESSONS[s].optional);
    const d = ids.filter(isKnown).length;
    const pct = Math.round((100 * d) / ids.length);
    return `<section class="unit" style="--uc:var(--u${n % 8})" id="unit-${u.id}">
      <header class="unit-head">
        <div><span class="unit-num">${t('trail.unit', n + 1)}</span><h2>${L(u.title)}</h2><p>${L(u.sub)}</p></div>
        <div class="ring" style="--p:${pct}"><span>${d}/${ids.length}</span></div>
      </header>
      <ol class="wind">${pathSvg(u.steps)}${u.steps.map((s, i) => stopHtml(s, i, next)).join('')}</ol>
    </section>`;
  }).join('');
  return `<div class="trail-inner">
    <section class="trail-hero">
      <span class="eyebrow">${icon('route', 13)}${t('trail.eyebrow')}</span>
      <h1>${t('trail.h1')}</h1>
      <p class="lead">${t('trail.lead')}</p>
      <div class="trail-stats">
        <div><b>${done}<small>/${total}</small></b><span>${t('trail.statLessons')}</span></div>
        <div><b>${tests.filter(isKnown).length}<small>/${tests.length}</small></b><span>${t('trail.statTests')}</span></div>
        <div><b>${exs.filter((s) => exDone(s.slice(1))).length}<small>/${exs.length}</small></b><span>${t('trail.statExercises')}</span></div>
        <div><b>${extras.filter(isDone).length}<small>/${extras.length}</small></b><span>${t('trail.statExtras')}</span></div>
      </div>
      <div class="trail-progress"><div class="bar"><i style="width:${(100 * done) / total}%"></i></div></div>
      <div class="hero-buttons"><a class="btn primary big" href="#trilha/${next}">${t(done ? 'trail.continue' : 'trail.start')}${icon('arrow', 15)}</a></div>
      <div class="trail-legend">
        <span class="lg"><i class="lg-node lesson"></i>${t('trail.lgLesson')}</span>
        <span class="lg"><i class="lg-node goal"></i>${t('trail.lgGoal')}</span>
        <span class="lg"><i class="lg-node test"></i>${t('trail.lgTest')}</span>
        <span class="lg"><i class="lg-node extra"></i>${t('trail.lgExtra')}</span>
        <span class="legend-rate">${rateHtml([1, 'logic'], { kind: false })}<span class="to">→</span>${rateHtml([5, 'logic'], { kind: false })}</span>
        <span class="legend-kind"><span class="kind kind-math">${icon('sigma', 12)}${t('trail.k.math')}</span><small>${t('trail.k.mathSub')}</small></span>
        <span class="legend-kind"><span class="kind kind-logic">${icon('puzzle', 12)}${t('trail.k.logic')}</span><small>${t('trail.k.logicSub')}</small></span>
      </div>
    </section>
    ${units}
  </div>`;
}

// ---------- lesson ----------
function lessonHtml(id) {
  const lesson = LESSONS[id];
  const i = LESSON_ORDER.indexOf(id);
  const prev = LESSON_ORDER[i - 1];
  const next = LESSON_ORDER[i + 1];
  const n = unitOf(id);
  const unit = TRAIL[n];
  // the exercises this lesson leads to: the milestones right after it
  const goals = [];
  for (let j = unit.steps.indexOf(id) + 1; j < unit.steps.length && unit.steps[j].startsWith('#'); j++) goals.push(unit.steps[j].slice(1));
  const uses = lesson.uses ? `<div class="uses"><b>${t('trail.uses')}</b>${lesson.uses.map((u) => `<a class="chip ${isKnown(u) ? 'done' : ''}" href="#trilha/${u}">${L(LESSONS[u].title)}</a>`).join('')}</div>` : '';
  const goalsHtml = goals.length ? `<div class="goals">${icon('flag', 14)}<span>${t('trail.unlocks')} ${goals.map((g) => `<a href="#aprender/${g}"><code>${g}</code></a>`).join(', ')}</span></div>` : '';
  const what = lesson.checkpoint ? `${icon('trophy', 13)}${t(lesson.final ? 'trail.final' : 'trail.test')}`
    : lesson.optional ? `${icon(lesson.tests ? 'code' : 'book', 13)}${t('trail.optional')}` : t('trail.lesson');
  const by = coveredBy(id);
  const badge = isDone(id) ? `<span class="badge ok">${icon('check', 12)} ${t(readOnly(lesson) ? 'trail.read' : 'tag.passed')}</span>`
    : by ? `<span class="badge ok" title="${esc(t('trail.known', by))}">${icon('check', 12)} ${t('trail.knownShort')}</span>` : '';
  const nav = `<div class="lesson-nav">
    ${prev ? `<a class="btn" href="#trilha/${prev}">${icon('back', 14)}${t('trail.prev')}</a>` : '<span></span>'}
    ${readOnly(lesson) ? `<button class="btn ${isDone(id) ? 'on' : 'primary'}" id="trail-read">${icon('check', 14)}${t(isDone(id) ? 'trail.read' : 'trail.markRead')}</button>` : ''}
    ${next ? `<a class="btn ${isKnown(id) && !readOnly(lesson) ? 'primary' : ''}" id="trail-next" href="#trilha/${next}">${t('trail.next')}${icon('arrow', 14)}</a>` : `<a class="btn" href="#trilha">${t('trail.back')}</a>`}
  </div>`;
  const text = `<article class="lesson-text">
        <span class="kicker"><a href="#trilha" class="unit-tag">${t('trail.unit', n + 1)} · ${L(unit.title)}</a><span>${what}</span>${badge}</span>
        <h1>${L(lesson.title)}</h1>
        <div class="rates">${rateHtml(lesson.rate)}</div>
        ${by ? `<p class="known-note">${icon('check', 14)}<span>${esc(t('trail.known', by))}</span></p>` : ''}
        <div class="lesson-body">${L(lesson.body)}</div>
        ${uses}
        ${readOnly(lesson) ? '' : `<div class="task"><h3>${icon('target', 15)}${t('trail.task')}</h3><p>${L(lesson.task)}</p></div>`}
        ${goalsHtml}
        ${readOnly(lesson) ? nav : ''}
      </article>`;
  return `<div class="lesson-page ${lesson.checkpoint ? 'is-test' : ''} ${lesson.optional ? 'is-extra' : ''}" style="--uc:var(--u${n % 8})">
    <nav class="lesson-top">
      <a class="btn ghost small" href="#trilha">${icon('back', 14)}${t('trail.back')}</a>
      <div class="bar"><i style="width:${(100 * (i + 1)) / LESSON_ORDER.length}%"></i></div>
      <span class="count">${i + 1} / ${LESSON_ORDER.length}</span>
    </nav>
    ${readOnly(lesson) ? `<div class="lesson-solo">${text}</div>` : `<div class="lesson-grid">
      ${text}
      <section class="lesson-work">
        <div class="toolbar">
          <div class="file-tab"><span class="filename">${fileOf(lesson)}</span></div>
          <span class="spacer"></span>
          <button class="btn ghost small" id="trail-reset">${icon('reset', 13)}<span>${t('btn.reset')}</span></button>
          <button class="btn primary" id="trail-check">${icon('play', 12)}${t('trail.check')}</button>
        </div>
        <div id="trail-editor" class="editor trail-editor"></div>
        <div id="trail-result" class="trail-result" aria-live="polite">${hintHtml(lesson)}</div>
        ${nav}
      </section>
    </div>`}
  </div>`;
}

function mountRead(root) {
  root.querySelector('#trail-read').onclick = (e) => {
    store.set(`trail:${current}`, Date.now());
    e.currentTarget.className = 'btn on';
    e.currentTarget.innerHTML = `${icon('check', 14)}${t('trail.read')}`;
    root.querySelector('#trail-next')?.classList.add('primary');
  };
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
    // toLP64: long is 64-bit, as on the exam machines (see lp64.js)
    const files = { [file]: toLP64(editor.state.doc.toString()) };
    if (lesson.kind === 'function') files['main.c'] = toLP64(lesson.testMain);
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
      root.querySelector('.kicker .badge')?.remove();
      root.querySelector('.kicker').insertAdjacentHTML('beforeend', `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>`);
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
