// A step-by-step drawing for every exam exercise, shown in the learn view of training (never
// in an exam). Each entry runs the exercise's algorithm on a short example and returns the
// frames that diagrams.js draws (see frameSvg there for what a frame holds).

const C = (pt, en) => ({ pt, en });
const k = (c) => `<code>'${c === '\0' ? '\\0' : c === '\n' ? '\\n' : c}'</code>`; // a char, as code
const code = (s) => `<code>${s}</code>`;
const isLow = (c) => c >= 'a' && c <= 'z';
const isUp = (c) => c >= 'A' && c <= 'Z';
const isSp = (c) => c === ' ' || c === '\t';

/** hi map: cells before i done, i current. */
function hi(i, len, cur = 'hi', extra = {}) {
  const m = {};
  for (let n = 0; n < Math.min(i, len); n++) m[n] = 'done';
  m[i] = i >= len ? 'endhi' : cur;
  return { ...m, ...extra };
}
const row = (name, s, i, opts = {}) => ({ name, s, hi: i === undefined ? opts.hi : hi(i, [...s].length, opts.cur, opts.extra), ptrs: i === undefined ? opts.ptrs : [{ at: i, name: opts.p ?? 'i', cls: opts.pcls }], idx: opts.idx, end: opts.end });
const END = (out = '') => C(`${code("argv[1][i]")} é ${k('\0')}: a string acabou. Escreve o ${k('\n')}.`, `${code('argv[1][i]')} is ${k('\0')}: the string is over. Write the ${k('\n')}.`);

/** A program that writes something for each character of argv[1]. fn(c, i, s) -> { o, pt, en }. */
function walkMap(s, fn, name = 'argv[1]') {
  const frames = [];
  let out = '';
  [...s].forEach((c, i) => {
    const r = fn(c, i, s);
    out += r.o;
    frames.push({ rows: [row(name, s, i)], out, cap: C(r.pt, r.en) });
  });
  frames.push({ rows: [row(name, s, s.length)], out: out + '\n', cap: END() });
  return frames;
}

// ---------------------------------------------------------------- level 1

function first_word() {
  const s = '  hi you';
  return [
    { rows: [row('argv[1]', s, 0)], out: '', cap: C(`Primeiro salta os espaços e tabs do início: ${code("while (s[i] == ' ' || s[i] == '\\t') i++;")}`, `First skip the spaces and tabs at the start: ${code("while (s[i] == ' ' || s[i] == '\\t') i++;")}`) },
    { rows: [row('argv[1]', s, 2)], out: 'h', cap: C(`${code('i = 2')}: começa a palavra. Escreve ${k('h')}.`, `${code('i = 2')}: the word starts. Write ${k('h')}.`) },
    { rows: [row('argv[1]', s, 3)], out: 'hi', cap: C(`Escreve ${k('i')}: enquanto não for espaço, tab nem ${k('\0')}.`, `Write ${k('i')}: while it is not a space, a tab or ${k('\0')}.`) },
    { rows: [row('argv[1]', s, 4)], out: 'hi\n', cap: C(`Um espaço: a primeira palavra acabou. Pára e escreve o ${k('\n')} (também quando ${code('argc != 2')}).`, `A space: the first word is over. Stop and write the ${k('\n')} (also when ${code('argc != 2')}).`) },
  ];
}

function fizzbuzz() {
  const word = (i) => (i % 15 === 0 ? 'fizzbuzz' : i % 3 === 0 ? 'fizz' : i % 5 === 0 ? 'buzz' : String(i));
  const outTo = (n) => Array.from({ length: n }, (_, i) => word(i + 1) + '\n').join('');
  const f = (i, pt, en) => ({ vars: [{ name: 'i', value: i, cls: 'hi' }, { name: 'i % 3', value: i % 3, cls: i % 3 ? '' : 'new' }, { name: 'i % 5', value: i % 5, cls: i % 5 ? '' : 'new' }], out: outTo(i), cap: C(pt, en) });
  return [
    f(1, 'Nem múltiplo de 3 nem de 5: escreve o número.', 'Not a multiple of 3 or 5: write the number.'),
    f(3, `${code('i % 3 == 0')}: escreve ${code('fizz')}.`, `${code('i % 3 == 0')}: write ${code('fizz')}.`),
    f(5, `${code('i % 5 == 0')}: escreve ${code('buzz')}.`, `${code('i % 5 == 0')}: write ${code('buzz')}.`),
    f(15, `Múltiplo dos dois: ${code('fizzbuzz')}. Por isso o caso do 15 tem de ser testado <b>primeiro</b>.`, `A multiple of both: ${code('fizzbuzz')}. That is why the 15 case must be checked <b>first</b>.`),
  ];
}

function ft_strlen() {
  const s = 'hello';
  return [
    { rows: [row('str', s, 0)], cap: C(`${code('i = 0')}: ${code('str[0]')} não é ${k('\0')}, conta e avança.`, `${code('i = 0')}: ${code('str[0]')} is not ${k('\0')}, count and move on.`) },
    { rows: [row('str', s, 3)], cap: C(`${code('i = 3')}: ainda há letras.`, `${code('i = 3')}: still letters.`) },
    { rows: [row('str', s, 5)], ret: 5, cap: C(`${code('str[5]')} é ${k('\0')}: o ciclo pára e ${code('i')} é o tamanho. ${code('return (i);')}`, `${code('str[5]')} is ${k('\0')}: the loop stops and ${code('i')} is the length. ${code('return (i);')}`) },
  ];
}

function ft_putstr() {
  const s = 'hi!';
  const fr = [...s].map((c, i) => ({ rows: [row('str', s, i)], out: s.slice(0, i + 1), cap: C(`${code('write(1, &str[i], 1);')} escreve ${k(c)}.`, `${code('write(1, &str[i], 1);')} writes ${k(c)}.`) }));
  fr.push({ rows: [row('str', s, 3)], out: s, cap: C(`${k('\0')}: pára. O ${code('ft_putstr')} não escreve ${k('\n')}.`, `${k('\0')}: stop. ${code('ft_putstr')} writes no ${k('\n')}.`) });
  return fr;
}

function ft_strcpy() {
  const s = 'abc';
  const fr = [];
  for (let i = 0; i <= 3; i++) {
    const dest = [0, 1, 2, 3].map((n) => (n < i ? s[n] : n === i ? (i === 3 ? '\0' : s[n]) : ''));
    fr.push({
      rows: [row('s2', s, i), { name: 's1', s: dest, hi: { [i]: i === 3 ? 'endhi' : 'new' }, ptrs: [{ at: i, name: 'i' }], end: false }],
      ret: i === 3 ? 's1' : undefined,
      cap: i < 3 ? C(`${code(`s1[${i}] = s2[${i}];`)} copia ${k(s[i])}.`, `${code(`s1[${i}] = s2[${i}];`)} copies ${k(s[i])}.`)
        : C(`No fim, ${code("s1[i] = '\\0';")} e ${code('return (s1);')}.`, `At the end, ${code("s1[i] = '\\0';")} and ${code('return (s1);')}.`),
    });
  }
  return fr;
}

function ft_swap() {
  const f = (x, y, tmp, pt, en, h = {}) => ({ vars: [{ name: 'x (= *a)', value: x, cls: h.x }, { name: 'y (= *b)', value: y, cls: h.y }, { name: 'tmp', value: tmp, cls: h.t }], cap: C(pt, en) });
  return [
    f(4, 2, '?', `${code('ft_swap(&x, &y);')}: ${code('a')} aponta para ${code('x')} e ${code('b')} para ${code('y')}.`, `${code('ft_swap(&x, &y);')}: ${code('a')} points to ${code('x')} and ${code('b')} to ${code('y')}.`),
    f(4, 2, 4, `${code('tmp = *a;')} guarda o 4 antes de o perder.`, `${code('tmp = *a;')} keeps the 4 before it is lost.`, { t: 'hi' }),
    f(2, 2, 4, `${code('*a = *b;')}: o ${code('x')} passa a 2.`, `${code('*a = *b;')}: ${code('x')} becomes 2.`, { x: 'hi' }),
    f(2, 4, 4, `${code('*b = tmp;')}: o ${code('y')} fica com o 4. Trocados.`, `${code('*b = tmp;')}: ${code('y')} gets the 4. Swapped.`, { y: 'hi' }),
  ];
}

function repeat_alpha() {
  return walkMap('abC', (c) => {
    const n = c.toLowerCase().charCodeAt(0) - 96;
    return { o: c.repeat(n), pt: `${k(c)} é a letra n.º ${n}: escreve-a ${n} ${n === 1 ? 'vez' : 'vezes'} (${code(isUp(c) ? `'${c}' - 'A' + 1` : `'${c}' - 'a' + 1`)}).`, en: `${k(c)} is letter number ${n}: write it ${n} time${n === 1 ? '' : 's'} (${code(isUp(c) ? `'${c}' - 'A' + 1` : `'${c}' - 'a' + 1`)}).` };
  });
}

function rev_print() {
  const s = 'abc';
  const fr = [{ rows: [row('argv[1]', s, 3)], out: '', cap: C(`Primeiro vai até ao fim: ${code('i')} pára no ${k('\0')}.`, `First go to the end: ${code('i')} stops at the ${k('\0')}.`) }];
  for (let i = 2; i >= 0; i--) {
    fr.push({ rows: [{ name: 'argv[1]', s, hi: { [i]: 'hi', ...Object.fromEntries([...Array(3 - i - 1)].map((_, n) => [2 - n, 'done'])) }, ptrs: [{ at: i, name: 'i' }] }], out: s.slice(i).split('').reverse().join(''), cap: C(`${code('i--')} e escreve ${k(s[i])}.`, `${code('i--')} and write ${k(s[i])}.`) });
  }
  fr.push({ rows: [{ name: 'argv[1]', s, hi: { 0: 'done', 1: 'done', 2: 'done' } }], out: 'cba\n', cap: C(`${code('i')} chegou a 0: escreve o ${k('\n')}.`, `${code('i')} reached 0: write the ${k('\n')}.`) });
  return fr;
}

const rot = (c, n) => (isLow(c) ? String.fromCharCode(((c.charCodeAt(0) - 97 + n) % 26) + 97) : isUp(c) ? String.fromCharCode(((c.charCodeAt(0) - 65 + n) % 26) + 65) : c);
function rotN(s, n) {
  return walkMap(s, (c) => {
    if (!isLow(c) && !isUp(c)) return { o: c, pt: `${k(c)} não é letra: fica igual.`, en: `${k(c)} is not a letter: it stays.` };
    const base = isLow(c) ? 'a' : 'A';
    const pos = c.charCodeAt(0) - base.charCodeAt(0);
    const o = rot(c, n);
    const wrap = pos + n >= 26;
    return { o, pt: `${k(c)} é a posição ${pos}; ${pos} + ${n} = ${pos + n}${wrap ? `, passa do z: ${code('% 26')} dá ${(pos + n) % 26}` : ''} → ${k(o)}.`, en: `${k(c)} is position ${pos}; ${pos} + ${n} = ${pos + n}${wrap ? `, past z: ${code('% 26')} gives ${(pos + n) % 26}` : ''} → ${k(o)}.` };
  });
}
const rot_13 = () => rotN('Hey!', 13);
const rotone = () => rotN('Az!', 1);

function search_and_replace() {
  const fr = walkMap('abca', (c) => (c === 'a'
    ? { o: 'x', pt: `${k(c)} é igual a ${code('argv[2][0]')}: escreve ${code('argv[3][0]')}, ${k('x')}.`, en: `${k(c)} equals ${code('argv[2][0]')}: write ${code('argv[3][0]')}, ${k('x')}.` }
    : { o: c, pt: `${k(c)} não é ${k('a')}: escreve-o como está.`, en: `${k(c)} is not ${k('a')}: write it as it is.` }));
  fr.forEach((f) => { f.vars = [{ name: 'argv[2]', value: '"a"' }, { name: 'argv[3]', value: '"x"' }]; });
  return fr;
}

function ulstr() {
  return walkMap('aB c', (c) => (isLow(c) ? { o: c.toUpperCase(), pt: `${k(c)} é minúscula: ${code('c - 32')} → ${k(c.toUpperCase())}.`, en: `${k(c)} is lowercase: ${code('c - 32')} → ${k(c.toUpperCase())}.` }
    : isUp(c) ? { o: c.toLowerCase(), pt: `${k(c)} é maiúscula: ${code('c + 32')} → ${k(c.toLowerCase())}.`, en: `${k(c)} is uppercase: ${code('c + 32')} → ${k(c.toLowerCase())}.` }
      : { o: c, pt: 'Não é letra: fica igual.', en: 'Not a letter: it stays.' }));
}

// ---------------------------------------------------------------- level 2

function alpha_mirror() {
  return walkMap('abZ', (c) => {
    const o = isLow(c) ? String.fromCharCode(219 - c.charCodeAt(0)) : String.fromCharCode(155 - c.charCodeAt(0));
    const f = isLow(c) ? `'a' + 'z' - '${c}'` : `'A' + 'Z' - '${c}'`;
    return { o, pt: `${code(f)} → ${k(o)}: a distância ao ${isLow(c) ? 'a' : 'A'} passa a ser a distância ao ${isLow(c) ? 'z' : 'Z'}.`, en: `${code(f)} → ${k(o)}: the distance from ${isLow(c) ? 'a' : 'A'} becomes the distance from ${isLow(c) ? 'z' : 'Z'}.` };
  });
}

function setOps(s1, s2, union) {
  const fr = [];
  const seen = [];
  let out = '';
  const all = union ? s1 + s2 : s1;
  [...all].forEach((c, n) => {
    const inFirst = n < s1.length;
    const j = s2.indexOf(c);
    const was = seen.includes(c);
    let pt; let en; let write = false;
    if (was) { pt = `${k(c)} já saiu (está no ${code('seen')}): salta.`; en = `${k(c)} was already written (it is in ${code('seen')}): skip.`; }
    else if (!union && j < 0) { pt = `${k(c)} não está na segunda string: não sai.`; en = `${k(c)} is not in the second string: it does not show.`; }
    else { write = true; pt = union ? `${k(c)} ainda não saiu: escreve e marca ${code(`seen['${c}'] = 1`)}.` : `${k(c)} está na segunda string e ainda não saiu: escreve e marca-o.`; en = union ? `${k(c)} not written yet: write it and mark ${code(`seen['${c}'] = 1`)}.` : `${k(c)} is in the second string and not written yet: write it and mark it.`; }
    if (write) { out += c; seen.push(c); }
    const r1 = inFirst ? row('s1', s1, n) : { name: 's1', s: s1, hi: Object.fromEntries([...s1].map((_, m) => [m, 'done'])) };
    const r2 = inFirst ? { name: 's2', s: s2, hi: !union && j >= 0 ? { [j]: 'new' } : {} } : row('s2', s2, n - s1.length);
    fr.push({ rows: [r1, r2], vars: [{ name: 'seen', value: seen.join(' ') || '—' }], out, cap: C(pt, en) });
  });
  fr.push({ rows: [{ name: 's1', s: s1 }, { name: 's2', s: s2 }], vars: [{ name: 'seen', value: seen.join(' ') }], out: out + '\n', cap: C(`Fim: escreve o ${k('\n')}.`, `Done: write the ${k('\n')}.`) });
  return fr;
}
const inter = () => setOps('abca', 'cxa', false);
const union = () => setOps('abc', 'cd', true);

function last_word() {
  const s = 'hi you  ';
  return [
    { rows: [row('argv[1]', s, 8)], out: '', cap: C(`Vai até ao fim (${code('i')} no ${k('\0')}) e começa a recuar.`, `Go to the end (${code('i')} at the ${k('\0')}) and start going back.`) },
    { rows: [row('argv[1]', s, 5)], out: '', cap: C('Recua por cima dos espaços do fim: a última palavra acaba em <code>i = 5</code>.', 'Go back over the trailing spaces: the last word ends at <code>i = 5</code>.') },
    { rows: [row('argv[1]', s, 3)], out: '', cap: C('Recua enquanto não for espaço: a palavra começa em <code>i = 3</code>.', 'Go back while it is not a space: the word starts at <code>i = 3</code>.') },
    { rows: [{ name: 'argv[1]', s, hi: { 3: 'new', 4: 'new', 5: 'new' } }], out: 'you\n', cap: C(`Escreve daí para a frente até a um espaço ou ao ${k('\0')}, e o ${k('\n')}.`, `Write from there until a space or the ${k('\0')}, then the ${k('\n')}.`) },
  ];
}

function ft_atoi() {
  const s = '  -42x';
  const f = (i, sign, res, pt, en, ret) => ({ rows: [row('str', s, i)], vars: [{ name: 'sign', value: sign }, { name: 'res', value: res, cls: 'hi' }], ret, cap: C(pt, en) });
  return [
    f(0, 1, 0, 'Salta os espaços (e <code>\\t \\n \\v \\f \\r</code>).', 'Skip the spaces (and <code>\\t \\n \\v \\f \\r</code>).'),
    f(2, -1, 0, `Um ${k('-')}: ${code('sign = -1')} e avança. (Só um sinal.)`, `A ${k('-')}: ${code('sign = -1')} and move on. (One sign only.)`),
    f(3, -1, 4, `${code("res = res * 10 + ('4' - '0')")} → 4.`, `${code("res = res * 10 + ('4' - '0')")} → 4.`),
    f(4, -1, 42, `${code('res = 4 * 10 + 2')} → 42.`, `${code('res = 4 * 10 + 2')} → 42.`),
    f(5, -1, 42, `${k('x')} não é algarismo: pára. ${code('return (res * sign);')}`, `${k('x')} is not a digit: stop. ${code('return (res * sign);')}`, -42),
  ];
}

function camel_to_snake() {
  return walkMap('heyYou', (c) => (isUp(c) ? { o: '_' + c.toLowerCase(), pt: `${k(c)} é maiúscula: escreve ${k('_')} e depois ${k(c.toLowerCase())}.`, en: `${k(c)} is uppercase: write ${k('_')} then ${k(c.toLowerCase())}.` }
    : { o: c, pt: `${k(c)}: escreve como está.`, en: `${k(c)}: write it as it is.` }));
}

function do_op() {
  const v = (a, op, b, h) => [{ name: 'a', value: a, cls: h === 'a' ? 'hi' : '' }, { name: 'argv[2][0]', value: `'${op}'`, cls: h === 'op' ? 'hi' : '' }, { name: 'b', value: b, cls: h === 'b' ? 'hi' : '' }];
  return [
    { vars: v('?', '*', '?'), out: '', cap: C(`${code('./a.out "12" "*" "3"')}: três argumentos, senão só ${k('\n')}.`, `${code('./a.out "12" "*" "3"')}: three arguments, otherwise just ${k('\n')}.`) },
    { vars: v(12, '*', 3, 'a'), out: '', cap: C(`${code('atoi(argv[1])')} e ${code('atoi(argv[3])')}.`, `${code('atoi(argv[1])')} and ${code('atoi(argv[3])')}.`) },
    { vars: v(12, '*', 3, 'op'), out: '36\n', cap: C(`O operador é ${k('*')}: ${code('printf("%d\\n", a * b);')}`, `The operator is ${k('*')}: ${code('printf("%d\\n", a * b);')}`) },
  ];
}

function ft_strcmp() {
  const a = 'abc'; const b = 'abd';
  const f = (i, pt, en, ret) => ({ rows: [row('s1', a, i, { cur: i === 2 ? 'warnc' : 'hi' }), row('s2', b, i, { cur: i === 2 ? 'warnc' : 'hi' })], ret, cap: C(pt, en) });
  return [
    f(0, `${k('a')} e ${k('a')}: iguais, avança.`, `${k('a')} and ${k('a')}: equal, move on.`),
    f(1, `${k('b')} e ${k('b')}: iguais.`, `${k('b')} and ${k('b')}: equal.`),
    f(2, `${k('c')} e ${k('d')}: diferentes. ${code("return (s1[i] - s2[i]);")} → 99 - 100.`, `${k('c')} and ${k('d')}: different. ${code("return (s1[i] - s2[i]);")} → 99 - 100.`, -1),
  ];
}

function scanSet(s, set, inSet, name2, retFn, fnName) {
  const fr = [];
  for (let i = 0; i <= s.length; i++) {
    const c = s[i];
    const j = c === undefined ? -1 : set.indexOf(c);
    const stop = c === undefined || (inSet ? j < 0 : j >= 0);
    fr.push({
      rows: [row('s', s, i, { cur: stop && c !== undefined ? 'warnc' : 'hi' }), { name: name2, s: set, hi: j >= 0 ? { [j]: 'new' } : {} }],
      ret: stop ? retFn(i) : undefined,
      cap: c === undefined ? C(`Chegou ao ${k('\0')}: ${code(`return (${retFn(i) === 'NULL' ? 'NULL' : 'i'});`)}`, `Reached the ${k('\0')}: ${code(`return (${retFn(i) === 'NULL' ? 'NULL' : 'i'});`)}`)
        : j >= 0 ? C(`${k(c)} está em ${code(name2)}${stop ? `: pára. ${fnName === 'strpbrk' ? code('return (&s[i]);') : code('return (i);')}` : ': continua.'}`, `${k(c)} is in ${code(name2)}${stop ? `: stop. ${fnName === 'strpbrk' ? code('return (&s[i]);') : code('return (i);')}` : ': go on.'}`)
          : C(`${k(c)} não está em ${code(name2)}${stop ? `: pára. ${code('return (i);')}` : ': continua.'}`, `${k(c)} is not in ${code(name2)}${stop ? `: stop. ${code('return (i);')}` : ': go on.'}`),
    });
    if (stop) break;
  }
  return fr;
}
const ft_strcspn = () => scanSet('hello', 'lo', false, 'reject', (i) => i, 'strcspn');
const ft_strspn = () => scanSet('aabxc', 'ab', true, 'accept', (i) => i, 'strspn');
const ft_strpbrk = () => scanSet('hello', 'ol', false, 's2', (i) => (i === 5 ? 'NULL' : `"${'hello'.slice(i)}"`), 'strpbrk');

function ft_strdup() {
  const s = 'hey';
  return [
    { rows: [row('src', s, 3)], vars: [{ name: 'len', value: 3, cls: 'hi' }], cap: C(`Primeiro o tamanho: ${code('len = 3')}.`, `First the length: ${code('len = 3')}.`) },
    { rows: [{ name: 'src', s }, { name: 'dup', s: ['', '', '', ''], end: false }], cap: C(`${code('dup = malloc(sizeof(char) * (len + 1));')} e se for ${code('NULL')}, ${code('return (NULL);')}`, `${code('dup = malloc(sizeof(char) * (len + 1));')} and if it is ${code('NULL')}, ${code('return (NULL);')}`) },
    { rows: [{ name: 'src', s }, { name: 'dup', s: ['h', 'e', 'y', ''], hi: { 0: 'new', 1: 'new', 2: 'new' }, end: false }], cap: C('Copia carácter a carácter.', 'Copy character by character.') },
    { rows: [{ name: 'src', s }, { name: 'dup', s: ['h', 'e', 'y', '\0'], hi: { 0: 'new', 1: 'new', 2: 'new', 3: 'endhi' }, end: false }], ret: 'dup', cap: C(`Fecha com ${code("dup[i] = '\\0';")} e devolve a cópia.`, `Close it with ${code("dup[i] = '\\0';")} and return the copy.`) },
  ];
}

function ft_strrev() {
  const st = [['hello', 0, 4], ['oellh', 1, 3], ['olleh', 2, 2]];
  return st.map(([s, i, j], n) => ({
    rows: [{ name: 'str', s, idx: true, hi: { [i]: 'hi', [j]: 'hi', ...(n ? { 0: 'new', 4: 'new' } : {}), ...(n === 2 ? { 1: 'new', 3: 'new' } : {}) }, ptrs: [{ at: i, name: 'i' }, { at: j, name: 'j', cls: 'warn' }] }],
    ret: n === 2 ? 'str' : undefined,
    cap: [C(`${code('i')} no início, ${code('j')} em ${code('len - 1')}. Troca ${code('str[i]')} com ${code('str[j]')}.`, `${code('i')} at the start, ${code('j')} at ${code('len - 1')}. Swap ${code('str[i]')} and ${code('str[j]')}.`),
      C(`${code('i++')}, ${code('j--')} e troca de novo.`, `${code('i++')}, ${code('j--')} and swap again.`),
      C(`${code('i')} chegou a ${code('j')}: pára. ${code('return (str);')}`, `${code('i')} reached ${code('j')}: stop. ${code('return (str);')}`)][n],
  }));
}

function is_power_of_2() {
  return [
    { bits: [{ name: 'n', n: 8, hi: { 3: 'hi' } }], cap: C('Uma potência de 2 tem <b>um só</b> bit ligado: 8 = 00001000.', 'A power of 2 has <b>a single</b> bit on: 8 = 00001000.') },
    { bits: [{ name: 'n', n: 8, hi: { 3: 'hi' } }, { name: 'n - 1', n: 7, hi: { 0: 'warnc', 1: 'warnc', 2: 'warnc' } }, { name: 'n & (n - 1)', n: 0 }], ret: 1, cap: C(`${code('n - 1')} desliga esse bit e liga os de baixo: ${code('n & (n - 1)')} dá 0. É potência de 2.`, `${code('n - 1')} turns that bit off and the ones below on: ${code('n & (n - 1)')} gives 0. A power of 2.`) },
    { bits: [{ name: 'n', n: 6, hi: { 1: 'hi', 2: 'hi' } }, { name: 'n - 1', n: 5 }, { name: 'n & (n - 1)', n: 4, hi: { 2: 'warnc' } }], ret: 0, cap: C(`Com 6 (dois bits ligados) sobra um bit: não é. Cuidado com o ${code('0')}: não é potência de 2.`, `With 6 (two bits on) a bit is left: it is not. Careful with ${code('0')}: not a power of 2.`) },
  ];
}

function max() {
  const tab = [3, 9, 2];
  const f = (i, m, pt, en, ret) => ({ rows: [{ name: 'tab', s: tab.map(String), end: false, idx: true, hi: { [i]: 'hi' }, ptrs: [{ at: i, name: 'i' }] }], vars: [{ name: 'max', value: m, cls: 'new' }], ret, cap: C(pt, en) });
  return [
    { rows: [{ name: 'tab', s: tab.map(String), end: false, idx: true }], vars: [{ name: 'len', value: 3 }], cap: C(`Se ${code('len == 0')}, ${code('return (0);')}. Senão começa com ${code('max = tab[0]')}.`, `If ${code('len == 0')}, ${code('return (0);')}. Otherwise start with ${code('max = tab[0]')}.`) },
    f(1, 9, `${code('tab[1]')} = 9 &gt; 3: ${code('max = 9')}.`, `${code('tab[1]')} = 9 &gt; 3: ${code('max = 9')}.`),
    f(2, 9, `${code('tab[2]')} = 2 não é maior. Fim: ${code('return (max);')}`, `${code('tab[2]')} = 2 is not bigger. Done: ${code('return (max);')}`, 9),
  ];
}

function print_bits() {
  const n = 5;
  const outTo = (i) => Array.from({ length: 8 - i }, (_, m) => String((n >> (7 - m)) & 1)).join('');
  const f = (i, pt, en) => ({ bits: [{ name: 'octet', n, hi: { [i]: 'hi' } }], vars: [{ name: 'i', value: i }, { name: '(octet >> i) & 1', value: (n >> i) & 1, cls: 'hi' }], out: outTo(i), cap: C(pt, en) });
  return [
    f(7, `${code('i')} começa em 7 (o bit da esquerda) e desce. ${code("'0' + ((octet >> i) & 1)")} é ${k('0')} ou ${k('1')}.`, `${code('i')} starts at 7 (the leftmost bit) and goes down. ${code("'0' + ((octet >> i) & 1)")} is ${k('0')} or ${k('1')}.`),
    f(2, 'No bit 2 sai um 1.', 'Bit 2 gives a 1.'),
    f(0, 'O bit 0 é o último. Sem <code>\\n</code>: o enunciado não o pede.', 'Bit 0 is the last one. No <code>\\n</code>: the subject does not ask for it.'),
  ];
}

function reverse_bits() {
  const fr = [];
  let octet = 38; let res = 0;
  fr.push({ bits: [{ name: 'octet', n: octet }, { name: 'res', n: res }], cap: C(`8 vezes: ${code('res = (res << 1) | (octet & 1); octet >>= 1;')}`, `8 times: ${code('res = (res << 1) | (octet & 1); octet >>= 1;')}`) });
  for (let i = 1; i <= 8; i++) {
    const b = octet & 1;
    res = ((res << 1) | b) & 255;
    octet >>= 1;
    if (i <= 3 || i === 8) {
      fr.push({
        bits: [{ name: 'octet', n: octet }, { name: 'res', n: res, hi: { 0: 'hi' } }], ret: i === 8 ? res : undefined,
        cap: i === 8 ? C(`Ao fim de 8 voltas: 00100110 virou 01100100 (${res}).`, `After 8 rounds: 00100110 became 01100100 (${res}).`)
          : C(`Volta ${i}: o bit da direita do ${code('octet')} (${b}) entra pela direita do ${code('res')}, que anda para a esquerda.`, `Round ${i}: the rightmost bit of ${code('octet')} (${b}) enters ${code('res')} from the right, which moves left.`),
      });
    }
  }
  return fr;
}

function snake_to_camel() {
  let up = false;
  return walkMap('hi_you', (c) => {
    if (c === '_') { up = true; return { o: '', pt: `${k('_')} não se escreve: a próxima letra vai em maiúscula.`, en: `${k('_')} is not written: the next letter goes uppercase.` }; }
    if (up) { up = false; return { o: c.toUpperCase(), pt: `Vinha de um ${k('_')}: ${k(c.toUpperCase())}.`, en: `After a ${k('_')}: ${k(c.toUpperCase())}.` }; }
    return { o: c, pt: `${k(c)}: escreve como está.`, en: `${k(c)}: write it as it is.` };
  });
}

function swap_bits() {
  const hiL = { 7: 'hi', 6: 'hi', 5: 'hi', 4: 'hi' }; const hiR = { 3: 'warnc', 2: 'warnc', 1: 'warnc', 0: 'warnc' };
  return [
    { bits: [{ name: 'octet', n: 65, note: "65 = 'A'", hi: { ...hiL, ...hiR } }], cap: C('Duas metades de 4 bits: troca-as.', 'Two halves of 4 bits: swap them.') },
    { bits: [{ name: 'octet', n: 65, hi: { ...hiL, ...hiR } }, { name: 'octet >> 4', n: 4, hi: { 3: 'hi', 2: 'hi', 1: 'hi', 0: 'hi' } }, { name: 'octet << 4', n: (65 << 4) & 255, hi: { 7: 'warnc', 6: 'warnc', 5: 'warnc', 4: 'warnc' } }], cap: C(`${code('>> 4')} desce a metade da esquerda; ${code('<< 4')} sobe a da direita (o que passa do bit 7 perde-se num ${code('unsigned char')}).`, `${code('>> 4')} moves the left half down; ${code('<< 4')} moves the right half up (what passes bit 7 is lost in an ${code('unsigned char')}).`) },
    { bits: [{ name: '(o>>4)|(o<<4)', n: 20, note: '20', hi: { 7: 'warnc', 6: 'warnc', 5: 'warnc', 4: 'warnc', 3: 'hi', 2: 'hi', 1: 'hi', 0: 'hi' } }], ret: 20, cap: C(`O ${code('|')} junta as duas.`, `${code('|')} joins them.`) },
  ];
}

function wdmatch() {
  const a = 'ab'; const b = 'xaxb';
  const st = [[0, 0, false], [0, 1, true], [1, 2, false], [1, 3, true]];
  const fr = st.map(([i, j, m]) => ({
    rows: [row('argv[1]', a, i), row('argv[2]', b, j, { p: 'j', cur: m ? 'new' : 'hi' })], out: '',
    cap: m ? C(`${k(a[i])} encontrado: ${code('i++')}.`, `${k(a[i])} found: ${code('i++')}.`) : C(`${k(b[j])} não é ${k(a[i])}: só ${code('j++')}.`, `${k(b[j])} is not ${k(a[i])}: only ${code('j++')}.`),
  }));
  fr.push({ rows: [row('argv[1]', a, 2), { name: 'argv[2]', s: b }], out: 'ab\n', cap: C(`${code('argv[1][i]')} chegou ao ${k('\0')}: todas as letras apareceram por ordem. Escreve ${code('argv[1]')} e o ${k('\n')}.`, `${code('argv[1][i]')} reached the ${k('\0')}: all letters showed up in order. Write ${code('argv[1]')} and the ${k('\n')}.`) });
  return fr;
}

// ---------------------------------------------------------------- level 3

function epur_str() {
  const s = '  hi   you ';
  const f = (i, out, pt, en, h) => ({ rows: [{ name: 'argv[1]', s, hi: h ?? { [i]: 'hi' }, ptrs: [{ at: i, name: 'i' }] }], out, cap: C(pt, en) });
  return [
    f(0, '', 'Salta os espaços do início.', 'Skip the spaces at the start.'),
    f(2, 'hi', 'Escreve a palavra.', 'Write the word.', { 2: 'new', 3: 'new' }),
    f(4, 'hi', `Espaços: não escreve já. Só se vier outra palavra é que sai <b>um</b> espaço.`, `Spaces: do not write them yet. Only if another word comes is <b>one</b> space written.`, { 4: 'warnc', 5: 'warnc', 6: 'warnc' }),
    f(7, 'hi you', 'Veio uma palavra: escreve um espaço e a palavra.', 'A word came: write one space and the word.', { 7: 'new', 8: 'new', 9: 'new' }),
    f(10, 'hi you\n', `Espaço no fim e depois ${k('\0')}: nenhuma palavra a seguir, por isso nada de espaço. Escreve o ${k('\n')}.`, `A trailing space then ${k('\0')}: no word after it, so no space. Write the ${k('\n')}.`),
  ];
}

function pgcd() {
  const f = (a, b, pt, en, out) => ({ vars: [{ name: 'a', value: a }, { name: 'b', value: b, cls: 'hi' }, { name: 'a % b', value: b ? a % b : '—' }], out, cap: C(pt, en) });
  return [
    f(42, 10, `Euclides: enquanto ${code('b != 0')}, ${code('(a, b) = (b, a % b)')}.`, `Euclid: while ${code('b != 0')}, ${code('(a, b) = (b, a % b)')}.`),
    f(10, 2, '42 % 10 = 2: agora (10, 2).', '42 % 10 = 2: now (10, 2).'),
    f(2, 0, `${code('b')} é 0: o máximo divisor comum é ${code('a')}.`, `${code('b')} is 0: the greatest common divisor is ${code('a')}.`, '2\n'),
  ];
}

function range(rev) {
  const vals = rev ? [2, 1, 0, -1] : [-1, 0, 1, 2];
  const fr = [{ vars: [{ name: 'start', value: -1 }, { name: 'end', value: 2 }, { name: 'len', value: 4, cls: 'hi' }], cap: C(`${code('len = abs(end - start) + 1')} = 4 números. ${code('malloc(sizeof(int) * len)')}.`, `${code('len = abs(end - start) + 1')} = 4 numbers. ${code('malloc(sizeof(int) * len)')}.`) }];
  for (let i = 0; i < 4; i++) {
    fr.push({ rows: [{ name: 'tab', s: vals.map((v, n) => (n <= i ? String(v) : '')), end: false, idx: true, hi: { [i]: 'new' }, ptrs: [{ at: i, name: 'i' }] }], ret: i === 3 ? 'tab' : undefined, cap: i === 3 ? C('Cheio: devolve o array.', 'Full: return the array.') : C(`${code(`tab[${i}] = ${rev ? 'end' : 'start'} ${rev ? '-' : '+'} ${i}`)} = ${vals[i]}.`, `${code(`tab[${i}] = ${rev ? 'end' : 'start'} ${rev ? '-' : '+'} ${i}`)} = ${vals[i]}.`) });
  }
  return fr;
}
const ft_range = () => range(false);
const ft_rrange = () => range(true);

function add_prime_sum() {
  const f = (i, prime, sum, pt, en, out) => ({ vars: [{ name: 'i', value: i, cls: 'hi' }, { name: 'is_prime(i)', value: prime ? 1 : 0, cls: prime ? 'new' : 'warnc' }, { name: 'sum', value: sum }], out, cap: C(pt, en) });
  return [
    f(2, true, 2, `${code('./a.out 5')}: de 2 a 5, soma os primos. 2 é primo.`, `${code('./a.out 5')}: from 2 to 5, add up the primes. 2 is prime.`),
    f(3, true, 5, '3 é primo: sum = 5.', '3 is prime: sum = 5.'),
    f(4, false, 5, '4 % 2 == 0: não é primo.', '4 % 2 == 0: not prime.'),
    f(5, true, 10, `5 é primo: sum = 10. Escreve-o com ${code('put_nbr')} e o ${k('\n')}.`, `5 is prime: sum = 10. Write it with ${code('put_nbr')} and the ${k('\n')}.`, '10\n'),
  ];
}

function expand_str() {
  const s = 'hi you';
  return [
    { rows: [{ name: 'argv[1]', s, hi: { 0: 'new', 1: 'new' } }], out: 'hi', cap: C('Escreve a primeira palavra.', 'Write the first word.') },
    { rows: [{ name: 'argv[1]', s, hi: { 2: 'warnc' } }], out: 'hi', cap: C('Espaços: espera para ver se vem outra palavra.', 'Spaces: wait to see if another word comes.') },
    { rows: [{ name: 'argv[1]', s, hi: { 3: 'new', 4: 'new', 5: 'new' } }], out: 'hi   you', cap: C('Veio: escreve <b>três</b> espaços e a palavra.', 'It came: write <b>three</b> spaces and the word.') },
    { rows: [row('argv[1]', s, 6)], out: 'hi   you\n', cap: END() },
  ];
}

function ft_atoi_base() {
  const s = '1a';
  return [
    { rows: [row('str', s, 0)], vars: [{ name: 'base', value: 16 }, { name: 'res', value: 1, cls: 'hi' }], cap: C(`${k('1')} vale 1: ${code('res = 0 * 16 + 1')}.`, `${k('1')} is worth 1: ${code('res = 0 * 16 + 1')}.`) },
    { rows: [row('str', s, 1)], vars: [{ name: 'base', value: 16 }, { name: 'res', value: 26, cls: 'hi' }], cap: C(`${k('a')} vale ${code("'a' - 'a' + 10")} = 10: ${code('res = 1 * 16 + 10')}.`, `${k('a')} is worth ${code("'a' - 'a' + 10")} = 10: ${code('res = 1 * 16 + 10')}.`) },
    { rows: [row('str', s, 2)], vars: [{ name: 'base', value: 16 }, { name: 'res', value: 26 }], ret: 26, cap: C(`${k('\0')}: devolve 26. (Maiúsculas também contam: ${k('A')} vale 10.)`, `${k('\0')}: return 26. (Uppercase counts too: ${k('A')} is worth 10.)`) },
  ];
}

function listWalk(caps, out, ret) {
  const fr = [];
  for (let at = 0; at <= 3; at++) {
    fr.push({ list: { begin: 'begin', nodes: ['a', 'b', 'c'].map((v, n) => ({ v, cls: n === at ? 'hi' : n < at ? 'done' : '' })), ptrs: [{ at, name: at < 3 ? 'cur' : 'NULL', cls: at < 3 ? 'acc' : 'warn' }] }, out: out?.(at), ret: at === 3 ? ret : undefined, cap: C(...caps(at)) });
  }
  return fr;
}
const ft_list_size = () => listWalk((at) => (at < 3 ? [`${code(`count = ${at + 1}`)}, ${code('cur = cur->next;')}`, `${code(`count = ${at + 1}`)}, ${code('cur = cur->next;')}`] : [`${code('cur')} é ${code('NULL')}: devolve 3.`, `${code('cur')} is ${code('NULL')}: return 3.`]), undefined, 3);
const ft_list_foreach = () => listWalk((at) => (at < 3 ? [`${code('(*f)(cur->data);')} com ${code(`"${'abc'[at]}"`)}, depois ${code('cur = cur->next;')}`, `${code('(*f)(cur->data);')} with ${code(`"${'abc'[at]}"`)}, then ${code('cur = cur->next;')}`] : [`${code('cur')} é ${code('NULL')}: acabou.`, `${code('cur')} is ${code('NULL')}: done.`]), (at) => 'abc'.slice(0, Math.min(at + 1, 3)).split('').map((c) => `[${c}]`).join(''));

function hidenp() {
  const a = 'abc'; const b = 'xaybzc';
  const st = [[0, 1], [1, 3], [2, 5]];
  const fr = st.map(([i, j]) => ({ rows: [row('argv[1]', a, i), row('argv[2]', b, j, { p: 'j', cur: 'new' })], out: '', cap: C(`${k(a[i])} aparece em ${code(`argv[2][${j}]`)}: ${code('i++')} e continua no ${code('j')} seguinte.`, `${k(a[i])} shows up at ${code(`argv[2][${j}]`)}: ${code('i++')} and carry on from the next ${code('j')}.`) }));
  fr.push({ rows: [row('argv[1]', a, 3), { name: 'argv[2]', s: b }], out: '1\n', cap: C(`Todas encontradas, pela ordem: escreve ${code('1')}. (Se ${code('argv[2]')} acabasse primeiro, ${code('0')}.)`, `All found, in order: write ${code('1')}. (If ${code('argv[2]')} ran out first, ${code('0')}.)`) });
  return fr;
}

function lcm() {
  return [
    { vars: [{ name: 'a', value: 4 }, { name: 'b', value: 6 }], cap: C(`Se ${code('a')} ou ${code('b')} for 0, devolve 0.`, `If ${code('a')} or ${code('b')} is 0, return 0.`) },
    { vars: [{ name: 'a', value: 4 }, { name: 'b', value: 6 }, { name: 'n', value: 6, cls: 'hi' }], cap: C(`Começa no maior: ${code('n = 6')}. 6 % 4 = 2: ainda não.`, `Start at the bigger one: ${code('n = 6')}. 6 % 4 = 2: not yet.`) },
    { vars: [{ name: 'a', value: 4 }, { name: 'b', value: 6 }, { name: 'n', value: 12, cls: 'new' }], ret: 12, cap: C(`${code('n++')} até ${code('n % a == 0 && n % b == 0')}: 12.`, `${code('n++')} until ${code('n % a == 0 && n % b == 0')}: 12.`) },
  ];
}

function paramsum() {
  return [
    { rows: [{ name: 'argv', s: ['./a.out', '"1"', '"2"', '"x"'], end: false, idx: true, hi: { 1: 'new', 2: 'new', 3: 'new' } }], vars: [{ name: 'argc', value: 4, cls: 'hi' }], out: '3\n', cap: C(`O ${code('argv[0]')} é o nome do programa: os parâmetros são ${code('argc - 1')} = 3. O conteúdo não importa.`, `${code('argv[0]')} is the program's name: the parameters are ${code('argc - 1')} = 3. Their contents do not matter.`) },
    { rows: [{ name: 'argv', s: ['./a.out'], end: false, idx: true }], vars: [{ name: 'argc', value: 1 }], out: '0\n', cap: C(`Sem parâmetros: ${code('0')} e o ${k('\n')}.`, `No parameters: ${code('0')} and the ${k('\n')}.`) },
  ];
}

function print_hex() {
  return [
    { vars: [{ name: 'n', value: 300, cls: 'hi' }, { name: 'n / 16', value: 18 }, { name: 'n % 16', value: 12 }], out: '', cap: C(`${code('n >= 16')}: primeiro escreve ${code('n / 16')} (recursão), só depois o último algarismo.`, `${code('n >= 16')}: first write ${code('n / 16')} (recursion), only then the last digit.`) },
    { vars: [{ name: 'n', value: 18, cls: 'hi' }, { name: 'n / 16', value: 1 }, { name: 'n % 16', value: 2 }], out: '', cap: C('Com 18 o mesmo: primeiro o 1.', 'With 18 the same: first the 1.') },
    { vars: [{ name: 'n', value: 1, cls: 'hi' }], out: '1', cap: C(`1 &lt; 16: escreve ${code('"0123456789abcdef"[1]')}.`, `1 &lt; 16: write ${code('"0123456789abcdef"[1]')}.`) },
    { vars: [{ name: 'n', value: 18, cls: 'hi' }], out: '12', cap: C(`De volta ao 18: ${code('18 % 16')} = 2.`, `Back in 18: ${code('18 % 16')} = 2.`) },
    { vars: [{ name: 'n', value: 300, cls: 'hi' }], out: '12c\n', cap: C(`De volta ao 300: ${code('300 % 16')} = 12 → ${k('c')}. E o ${k('\n')}.`, `Back in 300: ${code('300 % 16')} = 12 → ${k('c')}. And the ${k('\n')}.`) },
  ];
}

function capitalizer(last) {
  return walkMap(last ? 'ab cd' : 'aB cD', (c, i, s) => {
    if (!isLow(c) && !isUp(c)) return { o: c, pt: 'Espaço: fica.', en: 'A space: it stays.' };
    const edge = last ? (i + 1 >= s.length || isSp(s[i + 1])) : (i === 0 || isSp(s[i - 1]));
    const o = edge ? c.toUpperCase() : c.toLowerCase();
    return edge
      ? { o, pt: `${k(c)} é a ${last ? 'última' : 'primeira'} letra da palavra (${last ? 'a seguir vem espaço ou o fim' : 'antes há espaço ou é o início'}): ${k(o)}.`, en: `${k(c)} is the ${last ? 'last' : 'first'} letter of the word (${last ? 'a space or the end follows' : 'a space or the start comes before'}): ${k(o)}.` }
      : { o, pt: `${k(c)} está no meio da palavra: minúscula, ${k(o)}.`, en: `${k(c)} is inside the word: lowercase, ${k(o)}.` };
  });
}
const str_capitalizer = () => capitalizer(false);
const rstr_capitalizer = () => capitalizer(true);

function tab_mult() {
  const outTo = (i) => Array.from({ length: i }, (_, m) => `${m + 1} x 3 = ${(m + 1) * 3}\n`).join('');
  return [1, 2, 9].map((i) => ({ vars: [{ name: 'i', value: i, cls: 'hi' }, { name: 'n', value: 3 }, { name: 'i * n', value: i * 3 }], out: outTo(i), cap: i === 9 ? C('Até ao 9. (Sem argumentos, só <code>\\n</code>.)', 'Up to 9. (No arguments, just <code>\\n</code>.)') : C(`Escreve ${code(`${i} x 3 = ${i * 3}`)} e o ${k('\n')}.`, `Write ${code(`${i} x 3 = ${i * 3}`)} and the ${k('\n')}.`) }));
}

// ---------------------------------------------------------------- level 4

function ft_itoa() {
  const order = [[4, '\0'], [3, '3'], [2, '2'], [1, '1'], [0, '-']];
  const caps = [
    C(`${code('-123')}: 4 caracteres, ${code('malloc(4 + 1)')}. O ${k('\0')} vai já para ${code('str[4]')}.`, `${code('-123')}: 4 characters, ${code('malloc(4 + 1)')}. The ${k('\0')} goes to ${code('str[4]')} right away.`),
    C(`${code("str[3] = '0' + 3")}; ${code('n /= 10')}. (Usa um ${code('long')} para o -2147483648.)`, `${code("str[3] = '0' + 3")}; ${code('n /= 10')}. (Use a ${code('long')} for -2147483648.)`),
    C('O 2, uma casa para trás.', 'The 2, one cell back.'),
    C('O 1.', 'The 1.'),
    C(`Negativo: ${code("str[0] = '-'")}. Devolve ${code('str')}.`, `Negative: ${code("str[0] = '-'")}. Return ${code('str')}.`),
  ];
  return order.map(([pos], n) => {
    const items = ['', '', '', '', ''];
    const h = {};
    for (let m = 0; m <= n; m++) { items[order[m][0]] = order[m][1]; h[order[m][0]] = m === n ? (pos === 4 ? 'endhi' : 'hi') : 'new'; }
    return { rows: [{ name: 'str', s: items, end: false, idx: true, hi: h, ptrs: [{ at: pos, name: `[${pos}]` }] }], vars: [{ name: 'n', value: ['-123', '-123', '-12', '-1', '0'][n] }], ret: n === 4 ? '"-123"' : undefined, cap: caps[n] };
  });
}

function ft_split() {
  const s = 'hi  you';
  return [
    { rows: [{ name: 'str', s, hi: { 0: 'new', 1: 'new', 4: 'new', 5: 'new', 6: 'new' } }], vars: [{ name: 'words', value: 2, cls: 'hi' }], cap: C('Primeiro conta as palavras: 2.', 'First count the words: 2.') },
    { rows: [{ name: 'str', s }], tab: [], cap: C(`${code('malloc(sizeof(char *) * (words + 1))')}: um lugar a mais para o ${code('NULL')}.`, `${code('malloc(sizeof(char *) * (words + 1))')}: one more slot for the ${code('NULL')}.`) },
    { rows: [{ name: 'str', s, hi: { 0: 'hi', 1: 'hi' }, ptrs: [{ at: 0, name: 'start' }, { at: 2, name: 'i', cls: 'warn' }] }], tab: ['hi'], cap: C(`Encontra o início e o fim da palavra, ${code('malloc(i - start + 1)')} e copia-a para ${code('tab[0]')}.`, `Find the word's start and end, ${code('malloc(i - start + 1)')} and copy it into ${code('tab[0]')}.`) },
    { rows: [{ name: 'str', s, hi: { 4: 'hi', 5: 'hi', 6: 'hi' }, ptrs: [{ at: 4, name: 'start' }, { at: 7, name: 'i', cls: 'warn' }] }], tab: ['hi', 'you'], ret: 'tab', cap: C(`Salta os espaços, copia ${code('"you"')} para ${code('tab[1]')}, e ${code('tab[2] = NULL')}.`, `Skip the spaces, copy ${code('"you"')} into ${code('tab[1]')}, and ${code('tab[2] = NULL')}.`) },
  ];
}

function wordsBack(s, words, rotate) {
  // rev_wstr: words from the last to the first; rostring: from the second, then the first
  const pos = [];
  let i = 0;
  while (i < s.length) {
    while (i < s.length && isSp(s[i])) i++;
    if (i >= s.length) break;
    const st = i;
    while (i < s.length && !isSp(s[i])) i++;
    pos.push([st, i]);
  }
  const order = rotate ? [...pos.slice(1), pos[0]] : [...pos].reverse();
  const fr = [];
  let out = '';
  order.forEach(([st, en], n) => {
    out += (n ? ' ' : '') + s.slice(st, en);
    const h = {};
    for (let m = st; m < en; m++) h[m] = 'new';
    fr.push({ rows: [{ name: 'argv[1]', s, hi: h, ptrs: [{ at: st, name: 'start' }] }], out, cap: rotate
      ? (n === order.length - 1 ? C('Por fim a primeira palavra.', 'Finally the first word.') : C(n === 0 ? 'Salta a primeira palavra e escreve as outras, com um espaço entre elas.' : 'A seguinte.', n === 0 ? 'Skip the first word and write the others, one space between them.' : 'The next one.'))
      : (n === 0 ? C('Do fim para o início: encontra o início da última palavra e escreve-a.', 'From the end to the start: find where the last word starts and write it.') : C('Um espaço e a palavra anterior.', 'A space and the word before.')) });
  });
  fr.push({ rows: [{ name: 'argv[1]', s }], out: out + '\n', cap: C(`E o ${k('\n')}.`, `And the ${k('\n')}.`) });
  return fr;
}
const rev_wstr = () => wordsBack('hi you all', 3, false);
const rostring = () => wordsBack('hi you all', 3, true);

function flood_fill() {
  const grid = ['1100', '1001', '0011'];
  const order = [[0, 0], [0, 1], [1, 0]];
  const caps = [
    C(`${code('fill(tab, size, (t_point){0, 0}, \'1\')')}: dentro da grelha e é ${k('1')}: pinta ${k('F')} e chama para as 4 vizinhas.`, `${code('fill(tab, size, (t_point){0, 0}, \'1\')')}: inside the grid and it is ${k('1')}: paint ${k('F')} and call on the 4 neighbours.`),
    C('À direita, (x 1, y 0): pinta e espalha.', 'To the right, (x 1, y 0): paint and spread.'),
    C('Em baixo, (x 0, y 1): pinta. As outras vizinhas são <code>0</code>, já <code>F</code> ou fora: voltam logo.', 'Below, (x 0, y 1): paint. The other neighbours are <code>0</code>, already <code>F</code> or outside: they return at once.'),
    C(`A zona acabou. Os ${k('1')} da direita não tocam nesta, por isso ficam.`, `The zone is done. The ${k('1')}s on the right do not touch it, so they stay.`),
  ];
  return caps.map((cap, n) => {
    const done = order.slice(0, Math.min(n, 2) + 1);
    const h = {};
    const rows = grid.map((r, y) => [...r].map((c, x) => (done.some(([py, px]) => py === y && px === x) ? 'F' : c)).join(''));
    grid.forEach((r, y) => [...r].forEach((c, x) => {
      const p = done.some(([py, px]) => py === y && px === x);
      h[`${y},${x}`] = n < 3 && order[n][0] === y && order[n][1] === x ? 'hi' : p ? 'new' : c === '1' ? 'warnc' : '';
    }));
    return { grid: { rows, hi: h }, cap };
  });
}

function fprime() {
  const st = [[60, 2, '2'], [30, 2, '2*2'], [15, 3, '2*2*3'], [5, 5, '2*2*3*5']];
  const fr = st.map(([n, d, out], m) => ({ vars: [{ name: 'n', value: n }, { name: 'd', value: d, cls: 'hi' }, { name: 'n % d', value: 0, cls: 'new' }], out, cap: m === 0 ? C(`${code('n % 2 == 0')}: escreve 2 e ${code('n /= 2')}. O mesmo ${code('d')} pode repetir.`, `${code('n % 2 == 0')}: write 2 and ${code('n /= 2')}. The same ${code('d')} can repeat.`) : m === 2 ? C('15 já não divide por 2: d passa a 3.', '15 no longer divides by 2: d becomes 3.') : C(`Escreve ${code('*')} antes de cada fator que não seja o primeiro.`, `Write ${code('*')} before every factor but the first.`) }));
  fr.push({ vars: [{ name: 'n', value: 1 }], out: '2*2*3*5\n', cap: C(`${code('n')} chegou a 1: acabou. ${k('\n')}. (Com 1, escreve só ${code('1')}.)`, `${code('n')} reached 1: done. ${k('\n')}. (With 1, write just ${code('1')}.)`) });
  return fr;
}

function ft_list_remove_if() {
  const N = (v, cls) => ({ v, cls });
  return [
    { list: { begin: '*begin', nodes: [N('a', 'bad'), N('b'), N('a')] }, cap: C(`Apagar os nós com ${code('"a"')}. O primeiro é um deles: o caso do início.`, `Remove the nodes with ${code('"a"')}. The first is one of them: the start case.`) },
    { list: { begin: '*begin', nodes: [N('b', 'hi'), N('a', 'bad')], ptrs: [{ at: 0, name: 'cur' }] }, cap: C(`${code('tmp = *begin_list; *begin_list = tmp->next; free(tmp);')} e repete enquanto o início coincidir.`, `${code('tmp = *begin_list; *begin_list = tmp->next; free(tmp);')} and repeat while the start matches.`) },
    { list: { begin: '*begin', nodes: [N('b', 'hi'), N('a', 'bad')], ptrs: [{ at: 0, name: 'cur' }] }, cap: C(`Agora no meio: ${code('cur->next')} é ${code('"a"')} (${code('cmp == 0')}).`, `Now in the middle: ${code('cur->next')} is ${code('"a"')} (${code('cmp == 0')}).`) },
    { list: { begin: '*begin', nodes: [N('b', 'hi')], ptrs: [{ at: 0, name: 'cur' }] }, cap: C(`${code('cur->next = tmp->next; free(tmp);')} Fica só o ${code('"b"')}.`, `${code('cur->next = tmp->next; free(tmp);')} Only ${code('"b"')} is left.`) },
  ];
}

function options() {
  return [
    { bits: [{ name: 'opts', n: 0 }], out: '', cap: C(`${code('./a.out -ab')}: cada letra liga o bit ${code("c - 'a'")}.`, `${code('./a.out -ab')}: each letter turns on bit ${code("c - 'a'")}.`) },
    { bits: [{ name: 'opts', n: 1, hi: { 0: 'hi' } }], out: '', cap: C(`${k('a')}: ${code('opts |= 1 << 0')}.`, `${k('a')}: ${code('opts |= 1 << 0')}.`) },
    { bits: [{ name: 'opts', n: 3, hi: { 1: 'hi', 0: 'new' } }], out: '', cap: C(`${k('b')}: ${code('opts |= 1 << 1')}. (Um ${code('-h')} escreve ${code('options: abcdefghijklmnopqrstuvwxyz')}; outra coisa, ${code('Invalid Option')}.)`, `${k('b')}: ${code('opts |= 1 << 1')}. (A ${code('-h')} writes ${code('options: abcdefghijklmnopqrstuvwxyz')}; anything else, ${code('Invalid Option')}.)`) },
    { bits: [{ name: 'opts', n: 3, hi: { 1: 'new', 0: 'new' } }], out: '00000000 00000000 00000000 00000011\n', cap: C('Escreve os 32 bits, do 31 ao 0, com um espaço a cada 8.', 'Write the 32 bits, from 31 to 0, with a space every 8.') },
  ];
}

function sort_int_tab() {
  const st = [[[3, 1, 2], 0, true], [[1, 3, 2], 1, true], [[1, 2, 3], 0, false], [[1, 2, 3], 1, false]];
  return st.map(([t, i, sw], n) => ({
    rows: [{ name: 'tab', s: t.map(String), end: false, idx: true, hi: { [i]: sw ? 'warnc' : 'hi', [i + 1]: sw ? 'warnc' : 'hi' }, ptrs: [{ at: i, name: 'i' }] }],
    cap: n === 0 ? C(`${code('tab[0] > tab[1]')}: troca e ${code('i = 0')} para recomeçar (bubble sort).`, `${code('tab[0] > tab[1]')}: swap and ${code('i = 0')} to start again (bubble sort).`)
      : n === 1 ? C('3 &gt; 2: troca.', '3 &gt; 2: swap.')
        : n === 2 ? C('Recomeça: 1 e 2 estão por ordem.', 'Start again: 1 and 2 are in order.')
          : C('2 e 3 também: uma passagem sem trocas, está ordenado.', '2 and 3 too: a pass with no swaps, it is sorted.'),
  }));
}

function sort_list() {
  const st = [[[3, 1, 2], 0, true], [[1, 3, 2], 1, true], [[1, 2, 3], 0, false]];
  return st.map(([t, i, sw], n) => ({
    list: { begin: 'lst', nodes: t.map((v, m) => ({ v: String(v), cls: m === i || m === i + 1 ? (sw ? 'warnc' : 'hi') : '' })), ptrs: [{ at: i, name: 'cur' }] },
    ret: n === 2 ? 'lst' : undefined,
    cap: n === 0 ? C(`${code('cmp(cur->data, cur->next->data) == 0')}: fora de ordem. Troca só os ${code('data')} e ${code('cur = lst')}.`, `${code('cmp(cur->data, cur->next->data) == 0')}: out of order. Swap just the ${code('data')} and ${code('cur = lst')}.`)
      : n === 1 ? C('3 e 2: troca outra vez.', '3 and 2: swap again.')
        : C(`Uma passagem sem trocas: devolve ${code('lst')}.`, `A pass with no swaps: return ${code('lst')}.`),
  }));
}

export const EX_DIAGRAMS = {
  first_word, fizzbuzz, ft_strlen, ft_putstr, ft_strcpy, ft_swap, repeat_alpha, rev_print, rot_13, rotone, search_and_replace, ulstr,
  alpha_mirror, inter, last_word, ft_atoi, camel_to_snake, do_op, ft_strcmp, ft_strcspn, ft_strdup, ft_strpbrk, ft_strrev, ft_strspn,
  is_power_of_2, max, print_bits, reverse_bits, snake_to_camel, swap_bits, union, wdmatch,
  epur_str, pgcd, ft_range, add_prime_sum, expand_str, ft_atoi_base, ft_list_size, ft_rrange, hidenp, lcm, paramsum, print_hex,
  rstr_capitalizer, str_capitalizer, tab_mult,
  ft_itoa, ft_split, rev_wstr, flood_fill, fprime, ft_list_foreach, ft_list_remove_if, options, rostring, sort_int_tab, sort_list,
};
