// A small simulated shell on top of xterm.js.
// It knows a handful of commands; gcc/cc/clang call clang compiled to WebAssembly,
// and ./program runs the result in a Web Worker.

import { compile, run, runCollect } from './toolchain.js';
import { t } from './i18n.js';
import { GUARD_H, GUARD_C, readGuard } from './guard.js';
import { randomTests } from './exercises/random.js';
import { hintsFor } from './hints.js';
import { makeTrace } from './trace.js';
import { findPage, renderPage, MAN_NAMES } from './man.js';

// Random tests added to the fixed ones on every grademe (see exercises/random.js).
const RANDOM_TESTS = 15;
import { toLP64 } from './lp64.js';

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', blue: '\x1b[34m', cyan: '\x1b[36m',
};
const EXAM_FLAGS = ['-Wall', '-Wextra', '-Werror'];
// gcc (used in the exam) accepts old-style `int (*cmp)()` calls under -Werror; recent clang does not.
const GCC_COMPAT = ['-Wno-deprecated-non-prototype'];
// In WebAssembly address 0 is ordinary memory, so *p with p == NULL would just work. On the exam's
// Linux it is a segmentation fault: make clang check every dereference for NULL and trap
// (the trap is reported as a segfault, see crashText).
const NULL_CHECK = ['-fsanitize=null', '-fsanitize-trap=null'];
const COMMANDS = ['help', 'ls', 'cat', 'cd', 'pwd', 'clear', 'echo', 'rm', 'gcc', 'cc', 'clang', 'grademe', 'examshell', 'man'];

/** Split a command line into words and operators, honouring quotes like bash. */
export function tokenize(line) {
  const tokens = [];
  let cur = null;
  let i = 0;
  const push = () => { if (cur !== null) tokens.push({ word: cur }); cur = null; };
  while (i < line.length) {
    const c = line[i];
    if (c === ' ' || c === '\t') { push(); i++; continue; }
    if (c === '&' && line[i + 1] === '&') { push(); tokens.push({ op: '&&' }); i += 2; continue; }
    if (c === '|') { push(); tokens.push({ op: '|' }); i++; continue; }
    if (c === ';') { push(); tokens.push({ op: ';' }); i++; continue; }
    cur ??= '';
    if (c === "'") {
      const end = line.indexOf("'", i + 1);
      if (end < 0) throw new Error(t('sh.quote1'));
      cur += line.slice(i + 1, end);
      i = end + 1;
    } else if (c === '"') {
      i++;
      while (i < line.length && line[i] !== '"') {
        if (line[i] === '\\' && i + 1 < line.length && '"\\$`'.includes(line[i + 1])) i++;
        cur += line[i++];
      }
      if (i >= line.length) throw new Error(t('sh.quote2'));
      i++;
    } else if (c === '\\' && i + 1 < line.length) {
      cur += line[i + 1];
      i += 2;
    } else {
      cur += c;
      i++;
    }
  }
  push();
  return tokens;
}

/** Bytes as `cat -e` (GNU) would show them. */
export function catE(text) {
  const bytes = typeof text === 'string' ? new TextEncoder().encode(text) : text;
  let s = '';
  for (let b of bytes) {
    if (b === 10) { s += '$\n'; continue; }
    if (b >= 128) { s += 'M-'; b -= 128; }
    if (b === 9) s += '^I';
    else if (b < 32) s += '^' + String.fromCharCode(b + 64);
    else if (b === 127) s += '^?';
    else s += String.fromCharCode(b);
  }
  return s;
}

function showArgs(args) {
  if (!args.length) return t('sh.noArgs');
  return args.map((a) => `"${a.replace(/\t/g, '\\t')}"`).join(' ');
}

function crashText(message) {
  if (/out of bounds/i.test(message)) return t('sh.segv');
  if (/unreachable/i.test(message)) return t('sh.null'); // the NULL check (or abort(), which the subjects do not allow)
  if (/call stack/i.test(message)) return t('sh.stack');
  return `crash: ${message}`;
}

export class Shell {
  /**
   * @param term   xterm Terminal
   * @param opts.workspace()  -> { files: Map<name, {data, exec}>, exercise }
   * @param opts.onGrade(exercise, passed)  called after grademe
   * @param opts.strict()    true in exam mode: grademe hides the test details
   * @param opts.canGrade()  a message if grademe is not allowed right now, else null
   * @param opts.status()    lines describing the exam/practice state, for `examshell`
   * @param opts.onCompile(stderr)  called after every compile (gcc and grademe), '' when clean
   * @param opts.beforeGrade()  called when grademe starts (the editor re-indents the code)
   * @param opts.onTrace(trace)  stores the trace of a failed grademe, returns its file name
   * @param opts.traces()    the stored traces: [{ name, text }]
   */
  constructor(term, { workspace, onGrade, strict, canGrade, beforeGrade, onCompile, status, onTrace, traces }) {
    this.term = term;
    this.workspace = workspace;
    this.onGrade = onGrade;
    this.strict = strict;
    this.canGrade = canGrade;
    this.beforeGrade = beforeGrade;
    this.onCompile = onCompile;
    this.status = status;
    this.onTrace = onTrace;
    this.traces = traces;
    // Current directory, from the home directory. '@' stands for the current exercise's name,
    // so ~/rendu/@ follows the exercise when it changes.
    this.dir = ['rendu', '@'];
    this.buffer = '';
    this.cursor = 0;
    this.history = [];
    this.histIndex = 0;
    this.busy = false;
    this.killCurrent = null;
    term.onData((d) => this.input(d));
  }

  get cwd() { return ['~', ...this.dir].join('/').replace('@', this.workspace().exercise.id); }
  get inRendu() { return this.dir.join('/') === 'rendu/@'; }

  // ---------- a small file tree ----------
  // ~/rendu/<id>/      the exercise's files (the editor's file, main.c, a.out, ...)
  // ~/subjects/<id>/   subject.en.txt (and subject.pt.txt), as in the exam

  /** The node at a path (array from ~): { dir: names[] } or { file: {data, exec} }, or null. */
  node(path) {
    const { files, exercise } = this.workspace();
    const key = path.join('/');
    const has = !exercise.lobby;
    if (key === '') return { dir: ['rendu', 'subjects', 'traces'] };
    if (key === 'traces') return { dir: (this.traces?.() ?? []).map((x) => x.name) };
    if (path.length === 2 && path[0] === 'traces') {
      const tr = (this.traces?.() ?? []).find((x) => x.name === path[1]);
      return tr ? { file: { data: tr.text, exec: false } } : null;
    }
    if (key === 'rendu') return { dir: has ? [exercise.id] : [] };
    if (key === 'subjects') return { dir: has && exercise.original ? [exercise.id] : [] };
    if (key === 'rendu/@') return has ? { dir: [...files.keys()] } : null;
    if (key === 'subjects/@') return has && exercise.original ? { dir: Object.keys(this.subjectFiles()) } : null;
    if (path.length === 3 && path[0] === 'rendu' && path[1] === '@') return files.has(path[2]) ? { file: files.get(path[2]) } : null;
    if (path.length === 3 && path[0] === 'subjects' && path[1] === '@') {
      const text = this.subjectFiles()[path[2]];
      return text === undefined ? null : { file: { data: text, exec: false } };
    }
    return null;
  }

  subjectFiles() {
    const { exercise } = this.workspace();
    const out = {};
    if (exercise.original) out['subject.en.txt'] = exercise.original;
    if (exercise.originalPt) out['subject.pt.txt'] = exercise.originalPt;
    return out;
  }

  /** A path typed by the user, as an array from ~ (not checked to exist). */
  resolve(p) {
    const id = this.workspace().exercise.id;
    let path;
    if (p === '~' || p.startsWith('~/')) { path = []; p = p.slice(1); }
    else if (p.startsWith('/home/student')) { path = []; p = p.slice('/home/student'.length); }
    else if (p.startsWith('/')) return null;
    else path = [...this.dir];
    for (const part of p.split('/')) {
      if (part === '' || part === '.') continue;
      if (part === '..') path.pop();
      else path.push(path.length === 1 && (path[0] === 'rendu' || path[0] === 'subjects') && part === id ? '@' : part);
    }
    return path;
  }

  /** The node for a typed path, with the path. */
  lookup(p) {
    const path = this.resolve(p);
    return { path, node: path ? this.node(path) : null };
  }

  get promptText() { return `${C.green}student${C.reset}:${C.blue}${this.cwd}${C.reset}$ `; }
  get promptLen() { return `student:${this.cwd}$ `.length; }

  write(s) { this.term.write(s); }
  println(s = '') { this.term.write(s + '\n'); }

  prompt() {
    this.buffer = '';
    this.cursor = 0;
    this.write(this.promptText);
  }

  redraw() {
    this.write('\r\x1b[K' + this.promptText + this.buffer);
    const back = this.buffer.length - this.cursor;
    if (back > 0) this.write(`\x1b[${back}D`);
  }

  /** Type a command as if the user did, then run it. */
  typeAndRun(line) {
    if (this.busy) return;
    this.buffer = line;
    this.cursor = line.length;
    this.redraw();
    this.input('\r');
  }

  input(data) {
    if (this.pager) return this.pagerKey(data);
    if (this.busy) {
      if (data === '\x03') { this.write('^C'); this.killCurrent?.(); }
      return;
    }
    // Pasted text: handle line by line.
    if (data.length > 1 && !data.startsWith('\x1b')) {
      for (const ch of data.replace(/\r\n/g, '\r')) this.input(ch);
      return;
    }
    switch (data) {
      case '\r': return this.submit();
      case '\x7f':
        if (this.cursor > 0) {
          this.buffer = this.buffer.slice(0, this.cursor - 1) + this.buffer.slice(this.cursor);
          this.cursor--;
          this.redraw();
        }
        return;
      case '\x03': this.println('^C'); return this.prompt();
      case '\x0c': this.term.clear(); return this.redraw();
      case '\t': return this.complete();
      case '\x1b[A': return this.historyMove(-1);
      case '\x1b[B': return this.historyMove(1);
      case '\x1b[D': if (this.cursor > 0) { this.cursor--; this.write(data); } return;
      case '\x1b[C': if (this.cursor < this.buffer.length) { this.cursor++; this.write(data); } return;
      case '\x1b[H': case '\x01': this.cursor = 0; return this.redraw();
      case '\x1b[F': case '\x05': this.cursor = this.buffer.length; return this.redraw();
      default:
        if (data.length === 1 && data >= ' ') {
          this.buffer = this.buffer.slice(0, this.cursor) + data + this.buffer.slice(this.cursor);
          this.cursor++;
          this.redraw();
        }
    }
  }

  historyMove(dir) {
    if (!this.history.length) return;
    this.histIndex = Math.max(0, Math.min(this.history.length, this.histIndex + dir));
    this.buffer = this.history[this.histIndex] ?? '';
    this.cursor = this.buffer.length;
    this.redraw();
  }

  complete() {
    const before = this.buffer.slice(0, this.cursor);
    const m = before.match(/(\S*)$/);
    const prefix = m[1];
    const isFirst = before.trim() === prefix;
    const slash = prefix.lastIndexOf('/');
    const base = slash >= 0 ? prefix.slice(0, slash + 1) : '';
    const { node, path } = this.lookup(base || '.');
    const id = this.workspace().exercise.id;
    const names = (node?.dir ?? []).map((n) => {
      const child = this.node([...path, n === id && path.length === 1 ? '@' : n]);
      return base + n + (child?.dir ? '/' : '');
    });
    const execs = this.inRendu ? [...this.workspace().files].filter(([, f]) => f.exec).map(([n]) => './' + n) : [];
    const manArg = /^\s*man\s+(\d\s+)?\S*$/.test(before);
    const pool = manArg ? MAN_NAMES : isFirst && !base ? [...COMMANDS, ...execs] : isFirst && base === './' ? execs : names;
    const hits = pool.filter((n) => n.startsWith(prefix));
    if (hits.length === 1) {
      const add = hits[0].slice(prefix.length) + (hits[0].endsWith('/') ? '' : ' ');
      this.buffer = before + add + this.buffer.slice(this.cursor);
      this.cursor += add.length;
      this.redraw();
    } else if (hits.length > 1) {
      this.println();
      this.println(hits.join('  '));
      this.redraw();
    }
  }

  async submit() {
    const line = this.buffer;
    this.println();
    if (line.trim()) {
      this.history.push(line);
      this.histIndex = this.history.length;
    }
    this.busy = true;
    try {
      await this.execLine(line);
    } catch (e) {
      this.println(`${C.red}bash: ${e.message}${C.reset}`);
    }
    this.busy = false;
    this.killCurrent = null;
    this.prompt();
  }

  async execLine(line) {
    const tokens = tokenize(line);
    // Split into commands joined by && or ;
    let cmd = [];
    const chain = [];
    for (const t of tokens) {
      if (t.op === '&&' || t.op === ';') { chain.push({ cmd, op: t.op }); cmd = []; } else cmd.push(t);
    }
    chain.push({ cmd, op: null });
    let prevOk = true;
    let prevOp = null;
    for (const { cmd: c, op } of chain) {
      if (prevOp === '&&' && !prevOk) break;
      if (c.length) prevOk = (await this.execPipeline(c)) === 0;
      prevOp = op;
    }
  }

  async execPipeline(tokens) {
    const parts = [[]];
    for (const t of tokens) {
      if (t.op === '|') parts.push([]);
      else parts[parts.length - 1].push(t.word);
    }
    if (parts.some((p) => !p.length)) throw new Error(t('sh.pipeSyntax'));
    if (parts.length > 2) throw new Error(t('sh.onePipe'));
    let filter = null;
    if (parts.length === 2) {
      const [name, ...rest] = parts[1];
      if (name !== 'cat' || rest.some((f) => f !== '-e')) {
        throw new Error(t('sh.catOnly'));
      }
      filter = rest.includes('-e') ? 'cat-e' : 'cat';
    }
    return this.execCommand(parts[0], filter);
  }

  out(text, filter) {
    this.write(filter === 'cat-e' ? catE(text) : text);
  }

  async execCommand([name, ...args], filter) {
    const { files, exercise } = this.workspace();
    switch (name) {
      case 'help':
        this.out([
          ...t('sh.help').map((l, i) => (i === 0 ? `${C.bold}${l}${C.reset}` : l)),
          '',
        ].join('\n'), filter);
        return 0;
      case 'clear':
        this.term.clear();
        return 0;
      case 'pwd':
        this.out(`${this.cwd.replace('~', '/home/student')}\n`, filter);
        return 0;
      case 'echo': {
        const n = args[0] === '-n';
        this.out(args.slice(n ? 1 : 0).join(' ') + (n ? '' : '\n'), filter);
        return 0;
      }
      case 'cd': {
        const target = args.find((a) => !a.startsWith('-')) ?? '~';
        const { path, node } = this.lookup(target);
        if (!node) { this.println(`bash: cd: ${target}: No such file or directory`); return 1; }
        if (!node.dir) { this.println(`bash: cd: ${target}: Not a directory`); return 1; }
        this.dir = path;
        return 0;
      }
      case 'ls': {
        const targets = args.filter((a) => !a.startsWith('-'));
        let status = 0;
        for (const target of targets.length ? targets : ['.']) {
          const { path, node } = this.lookup(target);
          if (!node) { this.println(`ls: cannot access '${target}': No such file or directory`); status = 2; continue; }
          if (targets.length > 1) this.out(`${target}:\n`, filter);
          if (node.file) { this.out(`${target}\n`, filter); continue; }
          const id = this.workspace().exercise.id;
          const fmt = [...node.dir].sort().map((n) => {
            const child = this.node([...path, n === id && path.length === 1 ? '@' : n]);
            if (child?.dir) return `${C.blue}${C.bold}${n}${C.reset}`;
            return child?.file.exec ? `${C.green}${C.bold}${n}${C.reset}` : n;
          });
          if (fmt.length) this.out(fmt.join('  ') + '\n', filter);
        }
        return status;
      }
      case 'cat': {
        const e = args.includes('-e');
        let status = 0;
        for (const f of args.filter((a) => a !== '-e')) {
          const { node } = this.lookup(f);
          if (!node) { this.println(`cat: ${f}: No such file or directory`); status = 1; continue; }
          if (node.dir) { this.println(`cat: ${f}: Is a directory`); status = 1; continue; }
          if (node.file.exec) { this.println(`cat: ${f}: ${t('sh.binary')}`); continue; }
          this.out(e || filter === 'cat-e' ? catE(node.file.data) : node.file.data, null);
        }
        return status;
      }
      case 'rm': {
        if (!this.inRendu) { this.println(t('sh.notInRendu', exercise.id)); return 1; }
        for (const f of args.filter((a) => !a.startsWith('-'))) {
          if (f === exercise.file) { this.println(`rm: ${f}: ${t('sh.rmEditor')}`); return 1; }
          if (!files.delete(f)) { this.println(`rm: ${f}: No such file or directory`); return 1; }
        }
        return 0;
      }
      case 'subject':
        this.println(t('sh.subject', exercise.id));
        return 0;
      case 'examshell':
        this.println(`${C.bold}${C.cyan}== ${t('es.title')} ==${C.reset}`);
        for (const line of this.status?.() ?? []) this.println(line);
        return 0;
      case 'vim': case 'vi': case 'nano': case 'emacs':
        this.println(t('sh.editor'));
        return 0;
      case 'gcc': case 'cc': case 'clang':
        if (!this.inRendu) { this.println(t('sh.notInRendu', exercise.id)); return 1; }
        return this.gcc(args);
      case 'grademe':
        return this.grademe();
      case 'man':
        return this.man(args, filter);
      default:
        if (name.startsWith('./')) {
          if (!this.inRendu) { this.println(t('sh.notInRendu', exercise.id)); return 127; }
          return this.runProgram(name.slice(2), args, filter);
        }
        this.println(`bash: ${name}: command not found`);
        return 127;
    }
  }

  // ---------- man, with a pager like less ----------

  async man(args, filter) {
    const words = args.filter((a) => !a.startsWith('-'));
    if (!words.length) {
      this.println('What manual page do you want?\nFor example, try \'man man\'.');
      return 1;
    }
    const section = /^\d$/.test(words[0]) && words.length > 1 ? words.shift() : null;
    let status = 0;
    for (const name of words) {
      const page = findPage(name, section);
      if (!page) {
        this.println(section ? `No manual entry for ${name} in section ${section}` : `No manual entry for ${name}`);
        status = 16;
        continue;
      }
      const lines = renderPage(page, this.term.cols);
      if (filter) { this.out(lines.map((l) => l.text).join('\n') + '\n', filter); continue; }
      await new Promise((done) => {
        this.pager = { page, lines, top: 0, search: null, typing: null, msg: '', done };
        this.write('\x1b[?1049h\x1b[?25l');
        this.drawPager();
      });
    }
    return status;
  }

  drawPager() {
    const pg = this.pager;
    const rows = this.term.rows - 1;
    const max = Math.max(0, pg.lines.length - rows);
    pg.top = Math.max(0, Math.min(pg.top, max));
    const mark = (text) => {
      if (!pg.search) return text;
      const re = new RegExp(pg.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      return text.replace(re, (m) => `\x1b[7m${m}\x1b[27m`);
    };
    let out = '\x1b[H\x1b[2J';
    for (let i = 0; i < rows; i++) {
      const l = pg.lines[pg.top + i];
      if (!l) { out += '\r\n'; continue; }
      out += (l.bold ? `${C.bold}${mark(l.text)}${C.reset}` : mark(l.text)) + '\r\n';
    }
    let status;
    if (pg.typing !== null) status = '/' + pg.typing;
    else if (pg.msg) status = `\x1b[7m${pg.msg}\x1b[27m`;
    else {
      const end = pg.top >= max ? ' (END)' : '';
      status = `\x1b[7m Manual page ${pg.page.name}(${pg.page.section}) line ${pg.top + 1}${end} (press h for help or q to quit)\x1b[27m`;
    }
    this.write(out + `\x1b[${rows + 1};1H\x1b[K` + status + (pg.typing !== null ? '\x1b[?25h' : '\x1b[?25l'));
  }

  findInPager(from, dir) {
    const pg = this.pager;
    const q = pg.search.toLowerCase();
    for (let i = from; i >= 0 && i < pg.lines.length; i += dir) {
      if (pg.lines[i].text.toLowerCase().includes(q)) { pg.top = i; return; }
    }
    pg.msg = 'Pattern not found';
  }

  pagerKey(data) {
    const pg = this.pager;
    const rows = this.term.rows - 1;
    pg.msg = '';
    if (pg.typing !== null) {
      if (data === '\r') {
        if (pg.typing) { pg.search = pg.typing; pg.typing = null; this.findInPager(pg.top + 1, 1); }
        else pg.typing = null;
      } else if (data === '\x7f') {
        if (pg.typing) pg.typing = pg.typing.slice(0, -1); else pg.typing = null;
      } else if (data === '\x1b' || data === '\x03') pg.typing = null;
      else if (data.length === 1 && data >= ' ') pg.typing += data;
      else if (data.length > 1 && !data.startsWith('\x1b')) pg.typing += data.replace(/[\r\n]/g, '');
      return this.drawPager();
    }
    switch (data) {
      case 'q': case 'Q': case '\x03':
        if (pg.back && data !== '\x03') { this.pager = pg.back; break; }
        this.write('\x1b[?1049l\x1b[?25h');
        this.pager = null;
        return (pg.back ?? pg).done();
      case ' ': case 'f': case '\x1b[6~': case '\x06': case 'z': pg.top += rows; break;
      case 'b': case '\x1b[5~': case '\x02': case 'w': pg.top -= rows; break;
      case 'd': case '\x04': pg.top += Math.floor(rows / 2); break;
      case 'u': case '\x15': pg.top -= Math.floor(rows / 2); break;
      case '\r': case 'j': case 'e': case '\x1b[B': case '\x0e': pg.top += 1; break;
      case 'k': case 'y': case '\x1b[A': case '\x10': pg.top -= 1; break;
      case 'g': case '<': case '\x1b[H': pg.top = 0; break;
      case 'G': case '>': case '\x1b[F': pg.top = pg.lines.length; break;
      case '/': pg.typing = ''; break;
      case 'n': if (pg.search) this.findInPager(pg.top + 1, 1); break;
      case 'N': if (pg.search) this.findInPager(pg.top - 1, -1); break;
      case 'h': case 'H': {
        const help = findPage('man');
        if (pg.page.name !== 'man') this.pager = { ...pg, page: help, lines: renderPage(help, this.term.cols), top: 0, search: null, back: pg };
        else if (pg.back) this.pager = pg.back;
        break;
      }
      default:
        if (data.length > 1 && !data.startsWith('\x1b')) { for (const ch of data) if (this.pager) this.pagerKey(ch); return; }
    }
    if (this.pager) this.drawPager();
  }

  sources() {
    const src = {};
    // toLP64: make `long` 64-bit like on the exam machines (see lp64.js).
    for (const [n, f] of this.workspace().files) if (!f.exec) src[n] = /\.[ch]$/.test(n) ? toLP64(f.data) : f.data;
    return src;
  }

  /**
   * Checks the code again with the flags of the last compile (gcc or grademe), without
   * building or printing anything: the editor calls it after edits to refresh its error marks.
   * Resolves the compiler messages, or null when there is nothing to repeat for this exercise.
   */
  async recheck() {
    const last = this.lastCheck;
    if (!last || last.files !== this.workspace().files) return null; // another exercise or mode since
    const r = await compile([...last.args, '-fsyntax-only'], { ...last.extra, ...this.sources() });
    return r.stderr || '';
  }

  async gcc(args) {
    if (!args.length) { this.println('clang: error: no input files'); return 1; }
    for (const a of args) {
      if (a.endsWith('.c') && !this.workspace().files.has(a)) {
        this.println(`clang: error: no such file or directory: '${a}'`);
        return 1;
      }
    }
    this.write(`${C.dim}${t('sh.compiling')}${C.reset}`);
    const cargs = ['clang', ...args, ...GCC_COMPAT, ...NULL_CHECK];
    this.lastCheck = { files: this.workspace().files, args: cargs, extra: {} };
    const r = await compile(cargs, this.sources());
    this.write('\r\x1b[K');
    this.onCompile?.(r.stderr || '');
    if (r.stderr) this.write(r.stderr);
    if (r.code !== 0) return r.code;
    for (const [name, data] of Object.entries(r.produced)) {
      this.workspace().files.set(name, { data, exec: true });
    }
    return 0;
  }

  async runProgram(name, args, filter) {
    const file = this.workspace().files.get(name);
    if (!file) { this.println(`bash: ./${name}: No such file or directory`); return 127; }
    if (!file.exec) { this.println(`bash: ./${name}: Permission denied`); return 126; }
    let atLineStart = true;
    const { promise, kill } = run(file.data, [name, ...args], {
      timeoutMs: 5000,
      onOutput: (fd, bytes) => {
        const shown = filter === 'cat-e' && fd === 1 ? catE(bytes) : bytes;
        if (shown.length) atLineStart = (typeof shown === 'string' ? shown.at(-1) === '\n' : shown.at(-1) === 10);
        this.write(shown);
      },
    });
    this.killCurrent = kill;
    const r = await promise;
    const nl = atLineStart ? '' : '\n';
    if (r.status === 'timeout') { this.println(`${nl}${C.yellow}${t('sh.timeout')}${C.reset}`); return 124; }
    if (r.status === 'killed') { this.println(); return 130; }
    if (r.status === 'crash') { this.println(`${nl}${C.red}${crashText(r.message)}${C.reset}`); return 139; }
    return r.code;
  }

  /** Grade the current exercise. In strict (exam) mode only SUCCESS/FAILURE is shown. */
  async grademe() {
    const blocked = this.canGrade?.();
    if (blocked) { this.println(blocked); return 1; }
    this.beforeGrade?.();
    const { files, exercise } = this.workspace();
    const strict = !!this.strict?.();
    const fixed = exercise.tests.length;
    const tests = [...exercise.tests, ...randomTests(exercise.id, (Date.now() ^ (Math.random() * 2 ** 32)) >>> 0, RANDOM_TESTS)];
    let leak = null;
    let overflow = null;
    let trace = null;
    const mode = strict ? 'exam' : 'train';
    const finish = (ok, passed) => {
      const total = tests.length;
      if (strict) this.println(ok ? `${C.green}${C.bold}>>>>>>>>>> SUCCESS <<<<<<<<<<${C.reset}` : `${C.red}${C.bold}>>>>>>>>>> FAILURE <<<<<<<<<<${C.reset}`);
      else this.println(ok
        ? `${C.green}${C.bold}SUCCESS${C.reset} — ${t('sh.okTests', passed, total)}`
        : `${C.red}${C.bold}FAILURE${C.reset} — ${t('sh.koTests', passed, total)}`);
      if (!ok && trace && this.onTrace) {
        const name = this.onTrace(trace);
        this.println(`${C.dim}${t('sh.traceSaved', `~/traces/${name}`)}${C.reset}`);
      }
      this.onGrade?.(exercise, ok);
      return ok ? 0 : 1;
    };
    this.println(`${C.bold}== grademe: ${exercise.id} ==${C.reset}`);
    const src = { [exercise.file]: toLP64(files.get(exercise.file).data) };
    // Headers the subject asks for (e.g. ft_list.h) are provided here, as given in the subject.
    for (const [name, data] of Object.entries(exercise.extraFiles ?? {})) src[name] = data;
    const inputs = [exercise.file];
    if (exercise.kind === 'function') {
      if (/\bmain\s*\(/.test(src[exercise.file])) {
        this.println(`${C.red}✗${C.reset} ${t('sh.noMain', exercise.file)}`);
        trace = makeTrace({ exercise, mode, kind: 'nomain', problem: t('sh.noMain', exercise.file) });
        return finish(false, 0);
      }
      src['__grade_main.c'] = exercise.testMain;
      inputs.push('__grade_main.c');
    }
    const guardFlags = [];
    if (exercise.guard) {
      src['__guard.h'] = GUARD_H;
      src['__guard.c'] = GUARD_C;
      guardFlags.push('-include', '__guard.h');
      inputs.push('__guard.c');
    }
    this.write(`${C.dim}${t('sh.compilingWith', EXAM_FLAGS.join(' '))}${C.reset}`);
    const cargs = ['clang', ...EXAM_FLAGS, ...GCC_COMPAT, ...NULL_CHECK, ...guardFlags, ...inputs, '-o', '__grade'];
    this.lastCheck = { files, args: cargs, extra: src };
    const r = await compile(cargs, src);
    this.write('\r\x1b[K');
    this.onCompile?.(r.stderr || '');
    if (r.code !== 0 || !r.produced.__grade) {
      this.write(r.stderr);
      this.println(`${C.red}✗${C.reset} ${t('sh.noCompile')}`);
      trace = makeTrace({ exercise, mode, kind: 'compile', stderr: r.stderr });
      return finish(false, 0);
    }
    const wasm = r.produced.__grade;
    let passed = 0;
    if (strict) this.write(`${C.dim}${t('sh.running')}${C.reset}`);
    for (const [i, args] of tests.entries()) {
      const expected = exercise.ref(args);
      const res = await runCollect(wasm, [exercise.id, ...args], 3000);
      let problem = null;
      if (res.status === 'timeout') problem = t('sh.slow');
      else if (res.status === 'crash') problem = crashText(res.message);
      else {
        const heap = readGuard(res.stderr);
        // In the exam, a heap overflow is only a warning: the real grader often does not notice it.
        const warnOnly = strict && heap.error?.kind === 'overflow';
        if (warnOnly) overflow ??= heap.error;
        if (heap.error && !warnOnly) problem = t(`sh.heap.${heap.error.kind}`, heap.error.size);
        else if (res.stdout !== expected) problem = t('sh.diffOut');
        if (heap.leak && !leak) leak = { ...heap.leak, args };
      }
      if (problem) {
        trace = makeTrace({
          exercise, mode, kind: 'test', test: i + 1, total: tests.length, random: i >= fixed,
          args, expected, got: res.stdout ?? '', problem,
        });
        if (!strict) {
          this.println(`${C.red}✗ ${t('sh.test', i + 1)}${i >= fixed ? ` ${t('sh.random')}` : ''}${C.reset}: ${problem}`);
          this.println(`  ${t('sh.args')} ${showArgs(args)}`);
          const diff = res.status === 'exit' && problem === t('sh.diffOut');
          if (diff) this.showDiff(expected, res.stdout);
          const hints = hintsFor({ expected: diff ? expected : undefined, got: diff ? res.stdout : undefined, args, exercise });
          for (const h of hints) this.println(`  ${C.yellow}${t('hint.label')}:${C.reset} ${h}`);
        }
        break;
      }
      passed++;
      if (!strict) this.println(`${C.green}✓${C.reset} ${t('sh.test', i + 1)}${i >= fixed ? ` ${t('sh.random')}` : ''} ${C.dim}${showArgs(args)}${C.reset}`);
    }
    // Leaks do not fail the exercise (the exam does not check them), but practice mode points them out.
    if (leak && !strict) {
      this.println(`${C.yellow}⚠ ${t('sh.leak', leak.bytes, leak.blocks)}${C.reset}`);
      this.println(`  ${t('sh.args')} ${showArgs(leak.args)}`);
    }
    if (strict) this.write('\r\x1b[K');
    if (overflow && strict) this.println(`${C.yellow}⚠ ${t('sh.heapWarn', overflow.size)}${C.reset}`);
    return finish(passed === tests.length, passed);
  }

  /** Show expected vs. obtained (as cat -e), around the first line that differs. */
  showDiff(expected, got) {
    const exp = catE(expected).split('\n');
    const out = catE(got).split('\n');
    let first = 0;
    while (first < exp.length && exp[first] === out[first]) first++;
    const from = Math.max(0, first - 2);
    const to = first + 3;
    const slice = (lines) => {
      const part = lines.slice(from, to).filter((l, i, a) => i < a.length - 1 || l !== '');
      const body = part.length ? part.map((l) => `    ${l}`).join('\n') + '\n' : `    ${t('sh.nothing')}\n`;
      return (from > 0 ? '    ...\n' : '') + body + (lines.length > to ? '    ...\n' : '');
    };
    this.println(`  ${t('sh.firstDiff', first + 1)}`);
    this.println(`  ${C.green}${t('sh.expected')}${C.reset} (cat -e):`);
    this.write(slice(exp));
    this.println(`  ${C.red}${t('sh.got')}${C.reset} (cat -e):`);
    this.write(slice(out));
  }
}
