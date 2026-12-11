// Traces of failed grademe runs, like the exam's ~/traces: the command, what was expected and
// what the program printed. Shown as a file in the terminal and side by side in a dialog.
import { t } from './i18n.js';
import { catE } from './shell.js';

const MAX_OUT = 8000; // characters kept of each output
const cut = (s) => (s && s.length > MAX_OUT ? s.slice(0, MAX_OUT) + '\n[...]\n' : s);

/** Quote an argument so it can be typed back into the terminal. */
export const quoteArg = (a) => `"${a.replace(/(["\\$`])/g, '\\$1')}"`;

/**
 * A trace for one failed grademe.
 * @param kind 'compile' | 'nomain' | 'test'
 */
export function makeTrace({ exercise, mode, kind, test = null, total = null, random = false, args = [], expected = null, got = null, stderr = '', problem = '' }) {
  return {
    id: exercise.id, file: exercise.file, prog: exercise.kind, mode, kind, at: Date.now(),
    test, total, random, args, expected: cut(expected), got: cut(got), stderr: cut(stderr), problem,
  };
}

/** The commands to reproduce the test in the terminal. */
export function traceCommand(tr) {
  const files = tr.prog === 'function' ? `${tr.file} main.c` : tr.file;
  return `gcc -Wall -Wextra -Werror ${files} && ./a.out ${tr.args.map(quoteArg).join(' ')} | cat -e`.replace(/ +\|/, ' |');
}

/** cat -e lines of an output (without the empty piece after the last newline). */
function lines(text) {
  if (text === null || text === undefined) return [];
  const l = catE(text).split('\n');
  if (l.at(-1) === '') l.pop();
  return l;
}

/** The first line where expected and obtained differ, and the column inside it. */
export function firstDiff(expected, got) {
  const a = lines(expected);
  const b = lines(got);
  let i = 0;
  while (i < Math.max(a.length, b.length) && a[i] === b[i]) i++;
  if (i === Math.max(a.length, b.length)) return null;
  const x = a[i] ?? '';
  const y = b[i] ?? '';
  let col = 0;
  while (col < Math.min(x.length, y.length) && x[col] === y[col]) col++;
  return { line: i, col };
}

/** The trace as a text file (what `cat ~/traces/<n>-<id>.trace` shows). */
export function traceText(tr) {
  const date = new Date(tr.at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
  const out = [`= ${t('trace.head', tr.id, tr.mode === 'exam')} — ${date}`];
  if (tr.kind === 'compile') {
    out.push(`= ${t('trace.compile')}`, '', tr.stderr.trimEnd());
  } else if (tr.kind === 'nomain') {
    out.push(`= ${tr.problem}`);
  } else {
    out.push(
      `= ${t('trace.test', tr.test, tr.total)}${tr.random ? ` ${t('sh.random')}` : ''}: ${tr.problem}`,
      `= ${t('trace.args')} ${tr.args.length ? tr.args.map(quoteArg).join(' ') : t('sh.noArgs')}`,
      `= ${t('trace.repro')} ${traceCommand(tr)}`,
      '',
      `--- ${t('trace.expected')} (cat -e) ---`,
      ...(tr.expected === null ? [t('trace.none')] : lines(tr.expected)),
      `--- ${t('trace.got')} (cat -e) ---`,
      ...(lines(tr.got).length ? lines(tr.got) : [t('sh.nothing')]),
    );
    const d = tr.expected !== null && firstDiff(tr.expected, tr.got);
    if (d) out.push('---', t('trace.firstDiff', d.line + 1, d.col + 1));
  }
  return out.join('\n') + '\n';
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** One column of the side-by-side view, with the differing lines and the first differing column marked. */
function column(title, cls, text, other, diff) {
  const mine = lines(text);
  const theirs = lines(other);
  const n = Math.max(mine.length, theirs.length, 1);
  const rows = [];
  for (let i = 0; i < n; i++) {
    const l = mine[i];
    const differs = l !== theirs[i];
    let body;
    if (l === undefined) body = `<span class="none">${i === 0 && !mine.length ? esc(t('sh.nothing')) : '∅'}</span>`;
    else if (diff && i === diff.line) body = `${esc(l.slice(0, diff.col))}<mark>${esc(l.slice(diff.col)) || ' '}</mark>`;
    else body = esc(l);
    rows.push(`<div class="row ${differs ? 'bad' : ''}"><span class="ln">${i + 1}</span><span class="txt">${body}</span></div>`);
  }
  return `<div class="col ${cls}"><div class="col-head">${title} <small>cat -e</small></div><div class="lines">${rows.join('')}</div></div>`;
}

/** The trace as HTML for the dialog. */
export function traceHtml(tr, icon) {
  const head = `<div class="trace-head">
      <div><span class="kicker">${esc(t('trace.head', tr.id, tr.mode === 'exam'))}</span>
      <h2>${tr.kind === 'test' ? `${esc(t('trace.test', tr.test, tr.total))}${tr.random ? ` <small>${esc(t('sh.random'))}</small>` : ''}` : esc(t('trace.failed'))}</h2></div>
      <span class="badge ko">${icon('x', 12)} ${esc(tr.kind === 'compile' ? t('trace.compile') : tr.problem)}</span></div>`;
  if (tr.kind === 'compile') return `${head}<pre class="trace-pre">${esc(tr.stderr)}</pre>`;
  if (tr.kind === 'nomain') return `${head}<p>${esc(tr.problem)}</p>`;
  const diff = tr.expected !== null ? firstDiff(tr.expected, tr.got) : null;
  return `${head}
    <div class="trace-cmd"><span>${esc(t('trace.args'))}</span><code>${tr.args.length ? esc(tr.args.map(quoteArg).join(' ')) : esc(t('sh.noArgs'))}</code></div>
    <div class="trace-cmd"><span>${esc(t('trace.repro'))}</span><code id="trace-repro">${esc(traceCommand(tr))}</code>
      <button class="btn ghost small" id="trace-run">${icon('terminal', 13)}${esc(t('trace.run'))}</button></div>
    ${diff ? `<p class="meta">${esc(t('trace.firstDiff', diff.line + 1, diff.col + 1))}</p>` : ''}
    <div class="trace-cols">
      ${column(esc(t('trace.expected')), 'exp', tr.expected ?? '', tr.got, diff)}
      ${column(esc(t('trace.got')), 'got', tr.got ?? '', tr.expected ?? '', diff)}
    </div>`;
}
