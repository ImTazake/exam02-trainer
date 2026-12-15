// The concepts trail page (#trilha, #trilha/<lesson>): a path through the exam's
// exercises with a small lesson and a mini-challenge before each one, and checkpoint
// tests that mix what was learned so far.
import { diagramHtml } from './diagrams.js';
import { EditorView } from 'codemirror';
import { EditorState, Compartment, Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { t, lang } from './i18n.js';
import { icon } from './icons.js';
import { compile, runCollect } from './toolchain.js';
import { toLP64 } from './lp64.js';
import { byId, byLevel, LEVELS } from './exercises/index.js';
import { LESSONS, TRAIL, LESSON_ORDER } from './trail/lessons.js';
import { RATINGS } from './trail/ratings.js';

const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const L = (o) => (o ? o[lang] ?? o.pt : '');
const isDone = (id) => !!store.get(`trail:${id}`);
// an exam exercise counts in the trail only when it was passed after opening it from the trail
const exDone = (ex) => !!store.get(`trailex:${ex}`);
// a unit's stops: its lessons and exercises, then its mini-exam ('@<unit>')
const unitSteps = (u) => [...u.steps, `@${u.id}`];
// every stop in order, and the final exam at the very end
const FINAL = '@final';
const STEPS = [...TRAIL.flatMap(unitSteps), FINAL];
const isExam = (s) => s.startsWith('@');
const stepDone = (s) => (s.startsWith('#') ? exDone(s.slice(1)) : isExam(s) ? !!store.get(`texam:${s.slice(1)}`) : isDone(s));
/** The first stop not done yet: everything after it that isn't done is locked. */
const frontier = () => STEPS.find((s) => !stepDone(s)) ?? null;
function locked(s) {
  if (stepDone(s)) return false;
  const f = frontier();
  return f !== null && STEPS.indexOf(s) > STEPS.indexOf(f);
}
const stepHref = (s) => (s.startsWith('#') ? `#trilha-ex/${s.slice(1)}` : `#trilha/${s}`);
const examName = (s) => t(s === FINAL ? 'trail.finalExam' : 'trail.exam');
const stepName = (s) => (s.startsWith('#') ? `<code>${s.slice(1)}</code>` : isExam(s) ? examName(s) : esc(L(LESSONS[s].title)));

let opts = { extensions: [], theme: () => [] }; // from main.js
const themeComp = new Compartment();
let editor = null;
let current = null; // the lesson on screen
let checking = false;

export function initTrail(o) { opts = o; }
/** Called by the settings when the editor theme changes. */
export function trailTheme() { editor?.dispatch({ effects: themeComp.reconfigure(opts.theme()) }); }
export const trailProgress = () => ({ done: STEPS.filter(stepDone).length, total: STEPS.length });
const nextStep = () => frontier() ?? STEPS[0];
const unitOf = (id) => TRAIL.findIndex((u) => unitSteps(u).includes(id));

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
  clearInterval(clock);
  current = null;
  const page = LESSONS[id] || id === FINAL || (id && isExam(id) && TRAIL.some((u) => `@${u.id}` === id)) ? id : null;
  // a unit just finished: its summary comes first, once
  const finished = TRAIL.find((u) => unitSteps(u).every(stepDone) && !store.get(`tunit:${u.id}`))
    ?? (stepDone(FINAL) && !store.get('tunit:final') ? { id: 'final' } : null);
  if (finished) {
    root.innerHTML = celebrateHtml(finished);
    root.querySelector('#trail-celebrate-go').onclick = (e) => {
      e.preventDefault();
      store.set(`tunit:${finished.id}`, Date.now());
      const to = e.currentTarget.getAttribute('href');
      if (location.hash === to) renderTrail(root, id);
      else location.hash = to;
    };
    window.scrollTo(0, 0);
    root.querySelector('#trail-celebrate-go').focus();
    return;
  }
  if (page && locked(page)) root.innerHTML = lockedHtml(page);
  else if (page && isExam(page)) {
    examPage(root, page.slice(1));
    window.scrollTo(0, 0);
    return;
  } else if (page) {
    current = page;
    root.innerHTML = lessonHtml(page);
    mountEditor(root);
  } else {
    root.innerHTML = overviewHtml();
    mountOverview(root);
    return;
  }
  window.scrollTo(0, 0);
}

// ---------- overview ----------
// A winding path per unit (straight on phones): round lessons, diamond exercises,
// and big trophy tests.
const ROW = 104; // px between stops (also in style.css)
const wave = (i) => Math.round(Math.sin(i * 0.8) * 100) / 100;

function stopHtml(step, i, next) {
  const x = wave(i);
  const side = x > 0.2 ? 'left' : 'right'; // the label goes on the roomier side
  const pos = `style="--x:${x}"`;
  if (step.startsWith('#')) {
    const ex = step.slice(1);
    const passed = exDone(ex);
    const lock = locked(step);
    return `<li class="stop goal ${passed ? 'done' : ''} ${lock ? 'locked' : ''} ${step === next ? 'next' : ''} ${side}" ${pos}><a ${lock ? 'aria-disabled="true"' : `href="${stepHref(step)}"`}>
      ${step === next ? `<span class="start">${t(trailProgress().done ? 'trail.here' : 'trail.go')}</span>` : ''}
      <span class="node"><span>${icon(passed ? 'check' : lock ? 'lock' : 'flag', 18)}</span></span>
      <span class="label"><small>${t('trail.exercise')} · ${t('level', byId[ex].level)}</small><b><code>${ex}</code></b><span class="rates">${rateHtml(RATINGS[ex])}</span></span></a></li>`;
  }
  if (isExam(step)) {
    const ok = stepDone(step);
    const lock = locked(step);
    const spec = examSpec(step.slice(1));
    return `<li class="stop test exam ${step === FINAL ? 'final-exam' : ''} ${ok ? 'done' : ''} ${lock ? 'locked' : ''} ${step === next ? 'next' : ''} ${side}" ${pos}><a ${lock ? 'aria-disabled="true"' : `href="${stepHref(step)}"`}>
    ${step === next ? `<span class="start">${t('trail.here')}</span>` : ''}
    <span class="node"><span>${icon(ok ? 'check' : lock ? 'lock' : step === FINAL ? 'trophy' : 'timer', ok ? 30 : 26)}</span></span>
    <span class="label"><small>${t(step === FINAL ? 'trail.finalKicker' : 'trail.examKicker')}</small><b>${examName(step)}</b><span class="exam-sub">${t('trail.examShort', spec.count, spec.min)}</span></span></a></li>`;
  }
  const lesson = LESSONS[step];
  const ok = isDone(step);
  const lock = locked(step);
  const kind = lesson.checkpoint ? 'test' : 'lesson';
  const glyph = ok ? icon('check', kind === 'test' ? 30 : 24) : lock ? icon('lock', kind === 'test' ? 26 : 20)
    : kind === 'test' ? icon('trophy', 30) : icon(lesson.kind === 'program' ? 'terminal' : 'code', 22);
  const kicker = kind === 'test' ? `<small>${lesson.final ? t('trail.final') : t('trail.test')}</small>`
    : '';
  return `<li class="stop ${kind} ${ok ? 'done' : ''} ${lock ? 'locked' : ''} ${step === next ? 'next' : ''} ${side}" ${pos}><a ${lock ? 'aria-disabled="true"' : `href="#trilha/${step}"`}>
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
  const done = stepDone;
  const d = (filter) => pts.slice(0, -1).map((_, k) => (filter(k) ? seg(k) : '')).join(' ');
  return `<svg class="wire" viewBox="-1 0 2 ${steps.length * ROW}" preserveAspectRatio="none" aria-hidden="true" style="height:${steps.length * ROW}px">
    <path class="all" d="${d(() => true)}"/><path class="lit" d="${d((k) => done(steps[k]) && done(steps[k + 1]))}"/></svg>`;
}

function overviewHtml() {
  const { done, total } = trailProgress();
  const next = nextStep();
  const tests = LESSON_ORDER.filter((id) => LESSONS[id].checkpoint);
  const exs = TRAIL.flatMap((u) => u.steps.filter((s) => s.startsWith('#')));
  const units = TRAIL.map((u, n) => {
    const ids = unitSteps(u);
    const d = ids.filter(stepDone).length;
    const pct = Math.round((100 * d) / ids.length);
    // a finished unit starts folded (click the header to open it)
    const folded = d === ids.length && !opened.has(u.id);
    return `<section class="unit ${d === ids.length ? 'complete' : ''} ${folded ? 'folded' : ''}" style="--uc:var(--u${n % 8})" id="unit-${u.id}" data-unit="${u.id}">
      <header class="unit-head" ${d === ids.length ? `role="button" tabindex="0" aria-expanded="${!folded}" title="${esc(t('trail.fold'))}"` : ''}>
        <div><span class="unit-num">${t('trail.unit', n + 1)}${d === ids.length ? ` · ${t('trail.unitComplete')}` : ''}</span><h2>${L(u.title)}</h2><p>${L(u.sub)}</p></div>
        <div class="ring" style="--p:${pct}"><span>${d === ids.length ? icon('check', 20) : `${d}/${ids.length}`}</span></div>
      </header>
      <ol class="wind">${pathSvg(ids)}${ids.map((s, i) => stopHtml(s, i, next)).join('')}</ol>
    </section>`;
  }).join('');
  return `<div class="trail-inner">
    <section class="trail-hero">
      <span class="eyebrow">${icon('route', 13)}${t('trail.eyebrow')}</span>
      <h1>${t('trail.h1')}</h1>
      <p class="lead">${t('trail.lead')}</p>
      <div class="trail-stats">
        <div><b>${LESSON_ORDER.filter(isDone).length}<small>/${LESSON_ORDER.length}</small></b><span>${t('trail.statLessons')}</span></div>
        <div><b>${tests.filter(isDone).length}<small>/${tests.length}</small></b><span>${t('trail.statTests')}</span></div>
        <div><b>${exs.filter(stepDone).length}<small>/${exs.length}</small></b><span>${t('trail.statExercises')}</span></div>
      </div>
      <div class="trail-progress"><div class="bar"><i style="width:${(100 * done) / total}%"></i></div></div>
      <div class="hero-buttons"><a class="btn primary big" href="${stepHref(next)}">${t(done ? 'trail.continue' : 'trail.start')}${icon('arrow', 15)}</a></div>
      <div class="trail-legend">
        <span class="lg"><i class="lg-node lesson"></i>${t('trail.lgLesson')}</span>
        <span class="lg"><i class="lg-node goal"></i>${t('trail.lgGoal')}</span>
        <span class="lg"><i class="lg-node test"></i>${t('trail.lgTest')}</span>
        <span class="lg"><i class="lg-node exam"></i>${t('trail.lgExam')}</span>
        <span class="legend-rate">${rateHtml([1, 'logic'], { kind: false })}<span class="to">→</span>${rateHtml([5, 'logic'], { kind: false })}</span>
        <span class="legend-kind"><span class="kind kind-math">${icon('sigma', 12)}${t('trail.k.math')}</span><small>${t('trail.k.mathSub')}</small></span>
        <span class="legend-kind"><span class="kind kind-logic">${icon('puzzle', 12)}${t('trail.k.logic')}</span><small>${t('trail.k.logicSub')}</small></span>
      </div>
    </section>
    ${units}
    <section class="unit final-unit ${stepDone(FINAL) ? 'complete' : ''}" style="--uc:var(--gold)" id="unit-final">
      <header class="unit-head">
        <div><span class="unit-num">${t('trail.finalKicker')}</span><h2>${t('trail.finalExam')}</h2><p>${t('trail.finalSub')}</p></div>
        <div class="ring" style="--p:${stepDone(FINAL) ? 100 : 0}"><span>${icon(stepDone(FINAL) ? 'check' : 'trophy', 20)}</span></div>
      </header>
      <ol class="wind">${stopHtml(FINAL, 0, next)}</ol>
    </section>
  </div>`;
}

// ---------- lesson ----------
function lessonHtml(id) {
  const lesson = LESSONS[id];
  const i = STEPS.indexOf(id);
  const prev = STEPS[i - 1];
  const next = STEPS[i + 1];
  const n = unitOf(id);
  const unit = TRAIL[n];
  // the exercises this lesson leads to: the milestones right after it
  const goals = [];
  for (let j = unit.steps.indexOf(id) + 1; j < unit.steps.length && unit.steps[j].startsWith('#'); j++) goals.push(unit.steps[j].slice(1));
  const uses = lesson.uses ? `<div class="uses"><b>${t('trail.uses')}</b>${lesson.uses.map((u) => `<a class="chip ${isDone(u) ? 'done' : ''}" href="#trilha/${u}">${L(LESSONS[u].title)}</a>`).join('')}</div>` : '';
  const goalsHtml = goals.length ? `<div class="goals">${icon('flag', 14)}<span>${t('trail.unlocks')} ${goals.map((g) => `<a href="${stepHref(`#${g}`)}"><code>${g}</code></a>`).join(', ')}</span></div>` : '';
  const what = lesson.checkpoint ? `${icon('trophy', 13)}${t(lesson.final ? 'trail.final' : 'trail.test')}`
    : t('trail.lesson');
  const badge = isDone(id) ? `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>` : '';
  const nav = `<div class="lesson-nav">
    ${prev ? `<a class="btn" href="${stepHref(prev)}">${icon('back', 14)}${t('trail.prev')}</a>` : '<span></span>'}
    ${next ? nextBtn(next, isDone(id)) : `<a class="btn" href="#trilha">${t('trail.back')}</a>`}
  </div>`;
  const text = `<article class="lesson-text">
        <span class="kicker"><a href="#trilha" class="unit-tag">${t('trail.unit', n + 1)} · ${L(unit.title)}</a><span>${what}</span>${badge}</span>
        <h1>${L(lesson.title)}</h1>
        <div class="rates">${rateHtml(lesson.rate)}</div>
        <div class="task"><h3>${icon('target', 15)}${t('trail.task')}</h3><p>${L(lesson.task)}</p></div>
        <div class="lesson-body">${L(lesson.body)}${diagramHtml(id)}</div>
        ${uses}
        ${goalsHtml}
      </article>`;
  return `<div class="lesson-page ${lesson.checkpoint ? 'is-test' : ''}" style="--uc:var(--u${n % 8})">
    <nav class="lesson-top">
      <a class="btn ghost small" href="#trilha">${icon('back', 14)}${t('trail.back')}</a>
      <div class="bar" style="--uc:var(--u${n % 8})"><i style="width:${(100 * (unit.steps.indexOf(id) + 1)) / unitSteps(unit).length}%"></i></div>
      <span class="count" title="${esc(L(unit.title))}">${unit.steps.indexOf(id) + 1} / ${unitSteps(unit).length}</span>
    </nav>
    <div class="lesson-grid">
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
    </div>
  </div>`;
}

// the button to the next stop: to the exercise when it comes next, locked while it can't be opened yet
function nextBtn(next, primary) {
  const lock = locked(next);
  const label = next.startsWith('#') ? t('trail.doEx', next.slice(1)) : next === FINAL ? t('trail.goFinal') : isExam(next) ? t('trail.goExam') : t('trail.next');
  return `<a class="btn ${primary ? 'primary' : ''} ${lock ? 'locked' : ''}" id="trail-next" data-step="${next}" ${lock ? `aria-disabled="true" title="${esc(t('trail.lockedNext'))}"` : `href="${stepHref(next)}"`}>${lock ? icon('lock', 13) : ''}${label}${icon('arrow', 14)}</a>`;
}
// once the lesson is done, the next stop may open
function unlockNext(root) {
  const a = root.querySelector('#trail-next');
  if (!a) return;
  a.classList.add('primary');
  if (a.dataset.step && a.classList.contains('locked') && !locked(a.dataset.step)) a.outerHTML = nextBtn(a.dataset.step, true);
}

function lockedHtml(id) {
  const f = frontier();
  return `<div class="lesson-page"><div class="trail-locked">
    <span class="lock-big">${icon('lock', 30)}</span>
    <h1>${isExam(id) ? examName(id) : esc(L(LESSONS[id].title))}</h1>
    <p>${t('trail.lockedText')}</p>
    <a class="btn primary big" href="${stepHref(f)}">${t('trail.lockedGo')} ${stepName(f)}${icon('arrow', 15)}</a>
    <a class="btn ghost" href="#trilha">${icon('back', 14)}${t('trail.back')}</a>
  </div></div>`;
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
    // the code as it started: not a try (no failure counted, no hint given)
    const bare = (c) => c.replace(/\s+/g, '');
    if (bare(editor.state.doc.toString()) === bare(lesson.starter)) {
      out.innerHTML = `<div class="verdict idle">${icon('bulb', 15)}${t('trail.untouched')}</div>`;
      return;
    }
    const file = fileOf(lesson);
    // toLP64: long is 64-bit, as on the exam machines (see lp64.js)
    const files = { [file]: toLP64(editor.state.doc.toString()) };
    if (lesson.kind === 'function') files['main.c'] = toLP64(lesson.testMain);
    const r = await compile(['clang', '-Wall', '-Wextra', '-Werror', '-Wno-deprecated-non-prototype', '-fsanitize=null', '-fsanitize-trap=null', ...Object.keys(files), '-o', 'a.out'], files);
    if (current !== id) return;
    if (r.code !== 0 || !r.produced?.['a.out']) {
      if (!isDone(id)) store.set(`tfail:${id}`, fails(id) + 1);
      out.innerHTML = `<div class="verdict ko">${icon('x', 15)}${t('trail.noCompile')}</div><pre class="cc">${esc(r.stderr || '')}</pre>${helpHtml(lesson, id, false)}`;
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
    if (!all && !isDone(id)) store.set(`tfail:${id}`, fails(id) + 1);
    if (all) {
      store.set(`trail:${id}`, Date.now());
      unlockNext(root);
      // Enter goes on: the next button takes the focus
      const go = root.querySelector('#trail-next[href]');
      if (go) setTimeout(() => go.focus(), 0);
      root.querySelector('.kicker .badge') || root.querySelector('.kicker').insertAdjacentHTML('beforeend', `<span class="badge ok">${icon('check', 12)} ${t('tag.passed')}</span>`);
    }
    const verdict = all
      ? `<div class="verdict ok">${icon('check', 15)}${t(lesson.checkpoint ? 'trail.testOk' : 'trail.ok')}${root.querySelector('#trail-next[href]') ? `<span class="enter-hint"><kbd>Enter</kbd> ${t('trail.enterNext')}</span>` : ''}</div>`
      : `<div class="verdict ko">${icon('x', 15)}${t('trail.ko', passed, lesson.tests.length)}</div>`;
    out.innerHTML = `${verdict}<ul class="tests">${rows.join('')}</ul>${helpHtml(lesson, id, all || isDone(id))}`;
  } finally {
    checking = false;
    btn.disabled = false;
    if (current === id) reveal(out);
  }
}

// on a phone the result lands below the screen: scroll to it, or the button seems to do nothing
function reveal(el) {
  const r = el.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight - 80) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// the reference solution, folded: after a failed try or once solved
const solutionHtml = (lesson, solved = false) => `<details class="fold"><summary>${icon('code', 14)} ${t(solved ? 'trail.compare' : 'trail.solution')}</summary><pre>${esc(lesson.solution)}</pre></details>`;

// ---------- help before the solution ----------
// After the 1st failed try: the solution's skeleton (structure and conditions, the rest as …);
// after the 2nd: its first half; from the 3rd on, or once solved: the whole solution.
const HELP_STEPS = 3;
const fails = (id) => store.get(`tfail:${id}`, 0);
const structural = (line) => !line.trim() || /^\S/.test(line) || /^\s*([{}]|(while|if|else|return)\b)/.test(line);
function skeleton(src, keepUpTo = 0) {
  return src.split('\n').map((l, i) => (i < keepUpTo || structural(l) ? l : l.replace(/\S.*$/, '…'))).join('\n');
}
function helpHtml(lesson, id, solved) {
  const n = fails(id);
  if (solved || n >= HELP_STEPS) return solutionHtml(lesson, solved);
  if (n === 0) return '';
  const lines = lesson.solution.split('\n');
  const body = Math.max(0, lines.findIndex((l) => l.startsWith('{')));
  const text = n === 1 ? skeleton(lesson.solution) : skeleton(lesson.solution, body + Math.ceil((lines.length - body) / 2));
  return `<details class="fold help" open><summary>${icon('bulb', 14)} ${t(n === 1 ? 'trail.help1' : 'trail.help2')}</summary>
    <p class="help-left">${t('trail.helpLeft', HELP_STEPS - n)}</p><pre>${esc(text)}</pre></details>`;
}

// ---------- overview: start at the current stop, fold finished units ----------
const opened = new Set(); // finished units opened by hand
function mountOverview(root) {
  root.querySelectorAll('.unit.complete .unit-head').forEach((h) => {
    const toggle = () => {
      const unit = h.closest('.unit');
      const fold = !unit.classList.contains('folded');
      unit.classList.toggle('folded', fold);
      h.setAttribute('aria-expanded', String(!fold));
      if (fold) opened.delete(unit.dataset.unit); else opened.add(unit.dataset.unit);
    };
    h.onclick = toggle;
    h.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  });
  const here = trailProgress().done && root.querySelector('.stop.next');
  if (here) here.scrollIntoView({ block: 'center' });
  else window.scrollTo(0, 0);
}

// ---------- mini-exam at the end of each unit, and the final exam ----------
// A few exercises picked at random, against the clock, and grademe only says SUCCESS or
// FAILURE (no tests shown, no hints, no solution). The run is kept in 'trun'.
// The final exam (FINAL) at the end of the path: one exercise of each level, picked from all of
// them, with the time of a real exam.
const examSpec = (key) => (key === 'final' ? { count: LEVELS.length, min: 180 } : { count: 2, min: 40 });
let clock = null;
const run = () => store.get('trun');
const left = (r) => r.start + (r.ms ?? examSpec(r.unit).min * 60000) - Date.now();
const mins = (ms) => Math.max(0, Math.ceil(ms / 60000));
const clockText = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** The running mini-exam an exercise belongs to, while there's time left. */
export function trailExamFor(ex) {
  const r = run();
  return r && r.ids.includes(ex) && left(r) > 0 ? r : null;
}
/** An exercise passed during the mini-exam. Returns true when it was the last one. */
export function trailExamPassed(ex) {
  const r = trailExamFor(ex);
  if (!r) return false;
  if (!r.passed.includes(ex)) r.passed.push(ex);
  store.set('trun', r);
  if (!r.ids.every((i) => r.passed.includes(i))) return false;
  store.set(`texam:${r.unit}`, Date.now());
  localStorage.removeItem('trun');
  return true;
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
function startExam(key) {
  const spec = examSpec(key);
  let ids;
  if (key === 'final') ids = LEVELS.map((lv) => pick(byLevel(lv)).id);
  else {
    const pool = TRAIL.find((u) => u.id === key).steps.filter((s) => s.startsWith('#')).map((s) => s.slice(1));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    ids = pool.slice(0, spec.count);
  }
  for (const k of Object.keys(localStorage)) if (k.startsWith('tecode:')) localStorage.removeItem(k);
  store.set('trun', { unit: key, ids, start: Date.now(), ms: spec.min * 60000, passed: [] });
}

function examPage(root, unitId) {
  const final = unitId === 'final';
  const n = TRAIL.findIndex((u) => u.id === unitId);
  const unit = TRAIL[n];
  const spec = examSpec(unitId);
  const r = run()?.unit === unitId ? run() : null;
  const done = stepDone(`@${unitId}`);
  const count = final ? `${STEPS.length} / ${STEPS.length}` : `${unitSteps(unit).length} / ${unitSteps(unit).length}`;
  const head = `<nav class="lesson-top">
      <a class="btn ghost small" href="#trilha">${icon('back', 14)}${t('trail.back')}</a>
      <div class="bar"><i style="width:100%"></i></div>
      <span class="count">${count}</span>
    </nav>`;
  const name = examName(`@${unitId}`);
  let body;
  if (done) {
    body = `<span class="exam-big ok">${icon('check', 30)}</span><h1>${t('trail.examDone')}</h1>
      <p>${t('trail.examDoneText')}</p>
      <a class="btn primary big" href="${stepHref(nextStep())}">${t('trail.continueTrail')}${icon('arrow', 15)}</a>`;
  } else if (r && left(r) > 0) {
    body = `<span class="exam-big">${icon('timer', 30)}</span><h1>${name}</h1>
      <p class="exam-clock" id="trail-clock">${clockText(left(r))}</p>
      <ul class="exam-list">${r.ids.map((ex) => `<li class="${r.passed.includes(ex) ? 'ok' : ''}">
        <span class="mark">${icon(r.passed.includes(ex) ? 'check' : 'flag', 15)}</span><code>${ex}</code><small>${t('level', byId[ex].level)}</small>
        ${r.passed.includes(ex) ? `<span class="badge ok">${t('tag.passed')}</span>` : `<a class="btn primary small" href="${stepHref(`#${ex}`)}">${t('trail.examOpen')}${icon('arrow', 13)}</a>`}</li>`).join('')}</ul>
      <p class="exam-note">${t(final ? 'trail.finalNote' : 'trail.examNote')}</p>`;
  } else {
    body = `<span class="exam-big">${icon(final ? 'trophy' : 'timer', 30)}</span><h1>${final ? name : `${name} · ${esc(L(unit.title))}`}</h1>
      ${r ? `<p class="exam-over">${t(final ? 'trail.finalOver' : 'trail.examOver')}</p>` : ''}
      <ul class="exam-rules"><li>${final ? t('trail.finalRule1', spec.count) : t('trail.examRule1', spec.count)}</li><li>${final ? t('trail.finalRule2', spec.min / 60) : t('trail.examRule2', spec.min)}</li><li>${t('trail.examRule3')}</li><li>${t(final ? 'trail.finalRule4' : 'trail.examRule4')}</li></ul>
      <button class="btn primary big" id="trail-exam-start">${icon('play', 13)}${t(r ? 'trail.examRetry' : 'trail.examStart')}</button>`;
  }
  root.innerHTML = `<div class="lesson-page" style="--uc:${final ? 'var(--gold)' : `var(--u${n % 8})`}">${head}<div class="trail-exam">${body}</div></div>`;
  root.querySelector('#trail-exam-start')?.addEventListener('click', () => { startExam(unitId); examPage(root, unitId); });
  root.querySelector('.trail-exam .btn.primary.big')?.focus();
  if (r && left(r) > 0 && !done) {
    clock = setInterval(() => {
      const el = root.querySelector('#trail-clock');
      if (!el) { clearInterval(clock); return; }
      if (left(r) <= 0) { clearInterval(clock); examPage(root, unitId); return; }
      el.textContent = clockText(left(r));
    }, 1000);
  }
}

// ---------- the trail bar on the practice screen ----------
/** Shown above the subject when the exercise was opened from the trail. */
export function trailBarHtml(ex) {
  const r = trailExamFor(ex);
  if (r) {
    const n = TRAIL.findIndex((u) => u.id === r.unit);
    const passed = r.passed.includes(ex);
    return `<div class="trail-bar exam" style="--uc:${n < 0 ? 'var(--gold)' : `var(--u${n % 8})`}">${icon('timer', 14)}<span>${n < 0 ? t('trail.barFinal', mins(left(r))) : t('trail.barExam', n + 1, mins(left(r)))}</span>
      <a class="btn small ${passed ? 'primary' : ''}" href="#trilha/@${r.unit}">${t(n < 0 ? 'trail.backFinal' : 'trail.backExam')}${icon('arrow', 13)}</a></div>`;
  }
  const n = TRAIL.findIndex((u) => u.steps.includes(`#${ex}`));
  const done = exDone(ex);
  return `<div class="trail-bar" style="--uc:var(--u${Math.max(n, 0) % 8})">${icon('route', 14)}<span>${t('trail.barUnit', n + 1)}${done ? ` · <b>${t('trail.barDone')}</b>` : ''}</span>
    <a class="btn small ${done ? 'primary' : ''}" href="${done ? stepHref(nextStep()) : '#trilha'}">${t(done ? 'trail.continueTrail' : 'trail.backTrail')}${icon('arrow', 13)}</a></div>`;
}

// ---------- unit finished ----------
function celebrateHtml(unit) {
  if (unit.id === 'final') return finalDoneHtml();
  const n = TRAIL.indexOf(unit);
  const last = false; // the final exam still comes after the last unit
  const lessons = unit.steps.filter((s) => LESSONS[s]);
  const exs = unit.steps.filter((s) => s.startsWith('#')).map((s) => s.slice(1));
  const next = frontier();
  return `<div class="lesson-page" style="--uc:var(--u${n % 8})"><div class="trail-done">
    <span class="done-big">${icon('trophy', 38)}</span>
    <span class="unit-num">${t('trail.unit', n + 1)} · ${esc(L(unit.title))}</span>
    <h1>${t(last ? 'trail.allDone' : 'trail.unitDone', n + 1)}</h1>
    <p>${t(last ? 'trail.allDoneText' : 'trail.unitDoneText')}</p>
    <div class="done-stats">
      <div><b>${lessons.length}</b><span>${t('trail.statLessons')}</span></div>
      <div><b>${exs.length}</b><span>${t('trail.statExercises')}</span></div>
      <div><b>${icon('check', 18)}</b><span>${t('trail.exam')}</span></div>
    </div>
    <h3>${t('trail.learned')}</h3>
    <div class="done-chips">${lessons.map((s) => `<span class="chip">${esc(L(LESSONS[s].title))}</span>`).join('')}</div>
    <h3>${t('trail.canDo')}</h3>
    <div class="done-chips">${exs.map((e) => `<code class="chip">${e}</code>`).join('')}</div>
    <a class="btn primary big" id="trail-celebrate-go" href="${next ? stepHref(next) : '#trilha'}">${t(next ? 'trail.celebrateGo' : 'trail.back')}${icon('arrow', 15)}</a>
  </div></div>`;
}

function finalDoneHtml() {
  const exs = TRAIL.flatMap((u) => u.steps.filter((s) => s.startsWith('#')));
  return `<div class="lesson-page" style="--uc:var(--gold)"><div class="trail-done">
    <span class="done-big">${icon('trophy', 38)}</span>
    <span class="unit-num">${t('trail.finalExam')}</span>
    <h1>${t('trail.allDone')}</h1>
    <p>${t('trail.allDoneText')}</p>
    <div class="done-stats">
      <div><b>${LESSON_ORDER.length}</b><span>${t('trail.statLessons')}</span></div>
      <div><b>${exs.length}</b><span>${t('trail.statExercises')}</span></div>
      <div><b>${TRAIL.length + 1}</b><span>${t('trail.statExams')}</span></div>
    </div>
    <a class="btn primary big" id="trail-celebrate-go" href="#exame">${t('trail.tryExam')}${icon('arrow', 15)}</a>
  </div></div>`;
}
