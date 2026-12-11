// The compiler targets wasm32, where `long` is 32 bits. On the exam machines (64-bit Linux)
// `long` is 64 bits, and solutions often rely on it (e.g. `long n = nbr;` to handle INT_MIN).
// To behave like the exam, we rewrite the student's source before compiling:
//   - a lone `long` (not part of `long long`, not `long double`) becomes `long long`;
//   - in string literals, printf length `l` before d/i/u/o/x/X becomes `ll` (%ld -> %lld).
// Comments, character literals and preprocessor-free text are left untouched, and no line
// breaks are added or removed, so compiler messages keep their line numbers.

const IDENT = /[A-Za-z_0-9]/;

export function toLP64(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  // Tokens of the current statement, to decide on `long` runs.
  const words = []; // { start, end, text } of identifiers in `out`
  while (i < n) {
    const c = src[i];
    // comments
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i);
      const stop = end < 0 ? n : end;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    // string literal: rewrite printf length modifiers
    if (c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== '"' && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      const lit = src.slice(i, j + 1);
      out += lit.replace(/%([-+ #0]*\d*(?:\.\d+)?)l([diouxX])/g, '%$1ll$2');
      i = j + 1;
      continue;
    }
    // char literal
    if (c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== "'" && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    // identifier
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < n && IDENT.test(src[j])) j++;
      words.push({ text: src.slice(i, j), at: out.length });
      out += src.slice(i, j);
      i = j;
      continue;
    }
    out += c;
    i++;
  }
  // Second pass over identifiers: find runs of `long` separated only by whitespace.
  const parts = [];
  let last = 0;
  for (let k = 0; k < words.length; k++) {
    if (words[k].text !== 'long') continue;
    let run = 1;
    while (k + run < words.length && words[k + run].text === 'long' && onlySpace(out, words[k + run - 1], words[k + run])) run++;
    const next = words[k + run];
    const nextIsDouble = next && next.text === 'double' && onlySpace(out, words[k + run - 1], next);
    if (run === 1 && !nextIsDouble) {
      parts.push(out.slice(last, words[k].at), 'long long');
      last = words[k].at + 4;
    }
    k += run - 1;
  }
  parts.push(out.slice(last));
  return parts.join('');
}

function onlySpace(text, a, b) {
  return /^\s*$/.test(text.slice(a.at + a.text.length, b.at));
}
