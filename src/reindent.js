// Re-indents C code the way the 42 Norm does: one tab per level, braces on their own
// line at the level of the statement they belong to (Allman), the body of an if / else /
// while / for without braces one level in, preprocessor lines at column 0.
// Only the leading whitespace of each line changes (and trailing whitespace is dropped);
// the rest of every line is kept exactly as written. Lines inside a block comment are
// left alone.

const HEADER = /^(?:\}\s*)?(?:else\b|(?:if|while|for)\s*\()/;

// Scan one line, skipping strings, chars and comments; reports each { } ( ) seen.
function scan(line, state, on) {
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (state.comment) {
      if (c === '*' && line[i + 1] === '/') { state.comment = false; i++; }
      continue;
    }
    if (c === '/' && line[i + 1] === '/') return;
    if (c === '/' && line[i + 1] === '*') { state.comment = true; i++; continue; }
    if (c === '"' || c === "'") {
      for (i++; i < line.length && line[i] !== c; i++) if (line[i] === '\\') i++;
      continue;
    }
    on(c);
  }
}

// The line without comments and trailing spaces, to look at how it ends.
function code(line) {
  return line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '').trimEnd();
}

function run(text) {
  const out = [];
  const levels = []; // indent of the contents of each open brace
  const state = { comment: false };
  let pending = 0; // bodies without braces waiting for their statement
  let parens = 0;
  let header = false; // the statement started with if / else / while / for
  for (const raw of text.split('\n')) {
    if (state.comment) { out.push(raw.trimEnd()); scan(raw, state, () => {}); continue; }
    const line = raw.trim();
    if (!line) { out.push(''); continue; }
    if (line.startsWith('#')) { out.push(line); continue; }
    if (parens === 0) header = HEADER.test(line);
    const base = levels.length ? levels.at(-1) : 0;
    let ind;
    if (line.startsWith('}')) ind = Math.max(base - 1, 0);
    else if (line.startsWith('{')) ind = base + Math.max(pending - 1, 0);
    else ind = base + pending + (parens > 0 ? 1 : 0);
    out.push('\t'.repeat(ind) + line);

    let opened = 0;
    scan(line, state, (c) => {
      if (c === '{') { levels.push(ind + 1 + opened++); pending = 0; }
      else if (c === '}') { levels.pop(); if (opened) opened--; }
      else if (c === '(') parens++;
      else if (c === ')') parens = Math.max(parens - 1, 0);
    });
    const end = code(line);
    if (parens > 0 || !end) continue; // statement goes on in the next line
    if (header && !/[;{}]$/.test(end)) pending++;
    else if (/[;{}]$/.test(end)) pending = 0;
  }
  return { out, comment: state.comment };
}

// Every ( and { closed in order (strings, chars and comments skipped). With one missing,
// the indentation can't be worked out: a lost ) would push every line below to the right.
function balanced(text) {
  const state = { comment: false };
  const open = [];
  let ok = true;
  for (const line of text.split('\n')) {
    scan(line, state, (c) => {
      if (c === '(' || c === '{') open.push(c);
      else if (c === ')' || c === '}') { if (open.pop() !== (c === ')' ? '(' : '{')) ok = false; }
    });
    if (!ok) return false;
  }
  return open.length === 0;
}

/** The code re-indented; unchanged when its brackets don't match (it won't compile anyway). */
export function reindent(text) {
  return balanced(text) ? run(text).out.join('\n') : text;
}

// The indentation (in tabs) the Norm wants for a line, given the code above it.
// `line` is what the line holds (empty for a new line). Returns null inside a block
// comment, where the editor keeps its own indentation.
export function lineIndent(before, line) {
  const above = run(before);
  if (above.comment) return null;
  const text = line.trim() || 'x'; // an empty line is indented as a statement would be
  if (text.startsWith('#')) return 0;
  const { out } = run(`${before}\n${text}`);
  return out.at(-1).match(/^\t*/)[0].length;
}
