// Step-by-step drawings for the trail lessons where a picture helps most: strings and their
// '\0', pointers, char **, bits and linked lists. Each one is a list of steps; a step is an
// SVG scene and a caption (PT and EN). The colours come from CSS classes, so the drawings
// follow the light and dark themes. A lesson with an entry in DIAGRAMS gets the drawing under
// its text (see trail.js); mountDiagrams() draws them and ◀ ▶ moves between the steps.

import { lang } from './i18n.js';

const W = 560;
const CW = 50; // cell width
const CH = 40; // cell height
const GAP = 6;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const defs = () => `<defs>${['acc', 'mut', 'warn', 'bad'].map((c) => `<marker id="dg-m-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="dg-mk ${c}"/></marker>`).join('')}</defs>`;

/** A row of cells. Returns { svg, cx(i), top, bottom }. */
function cells(x, y, items, { cls = {}, idx = true, w = CW } = {}) {
  let svg = '';
  const cx = (i) => x + i * (w + GAP) + w / 2;
  items.forEach((v, i) => {
    const c = cls[i] ?? (v === "'\\0'" ? 'end' : v === '' ? 'empty' : '');
    svg += `<rect x="${x + i * (w + GAP)}" y="${y}" width="${w}" height="${CH}" rx="6" class="dg-cell ${c}"/>`;
    if (v !== '') svg += `<text x="${cx(i)}" y="${y + 26}" text-anchor="middle" class="dg-v ${c}">${esc(v)}</text>`;
    if (idx) svg += `<text x="${cx(i)}" y="${y + CH + 16}" text-anchor="middle" class="dg-idx ${c === 'hi' ? 'acc' : ''}">${i}</text>`;
  });
  return { svg, cx, top: y, bottom: y + CH };
}
/** A name badge above x with an arrow down to y. */
function ptr(x, y, name, cls = 'acc') {
  const w = Math.max(30, name.length * 9 + 14);
  return `<rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="24" rx="6" class="dg-badge ${cls}"/><text x="${x}" y="${y - 33}" text-anchor="middle" class="dg-badge-t">${esc(name)}</text>`
    + `<path d="M${x} ${y - 26} L${x} ${y - 4}" class="dg-line ${cls}" marker-end="url(#dg-m-${cls})"/>`;
}
const arrow = (d, cls = 'mut', dash = false) => `<path d="${d}" class="dg-line ${cls} ${dash ? 'dash' : ''}" marker-end="url(#dg-m-${cls})"/>`;
const label = (x, y, text, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="dg-lab ${cls}">${esc(text)}</text>`;
/** A variable: its name on top and a box with the value. */
function box(x, y, name, value, cls = '', w = 70) {
  return `${label(x + w / 2, y - 8, name, 'name', 'middle')}<rect x="${x}" y="${y}" width="${w}" height="${CH}" rx="6" class="dg-cell ${cls}"/>`
    + `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" class="dg-v ${cls}">${esc(value)}</text>`;
}
/** A list node [data|•] at x, y; returns { svg, dot: [x, y], left, right }. */
function node(x, y, data, cls = '') {
  const w = 96;
  return {
    svg: `<rect x="${x}" y="${y}" width="${w}" height="${CH}" rx="7" class="dg-cell ${cls}"/><line x1="${x + 54}" y1="${y}" x2="${x + 54}" y2="${y + CH}" class="dg-sep ${cls}"/>`
      + `<text x="${x + 27}" y="${y + 26}" text-anchor="middle" class="dg-v ${cls}">${esc(data)}</text><circle cx="${x + 75}" cy="${y + CH / 2}" r="4" class="dg-dot ${cls}"/>`,
    dot: [x + 75, y + CH / 2], left: x, right: x + w, mid: x + w / 2,
  };
}
/** 8 bits of n, with the positions on top (when top) and a name on the left. */
function bits(x, y, n, name, { cls = () => '', top = true, note = '' } = {}) {
  let svg = label(10, y + 18, name, 'name') + (note ? label(10, y + 34, note, 'small') : '');
  for (let k = 0; k < 8; k++) {
    const pos = 7 - k;
    const bx = x + k * 40;
    const b = (n >> pos) & 1;
    svg += `<rect x="${bx}" y="${y}" width="34" height="34" rx="5" class="dg-cell ${cls(pos, b)}"/><text x="${bx + 17}" y="${y + 23}" text-anchor="middle" class="dg-v ${cls(pos, b)} ${b ? 'one' : ''}">${b}</text>`;
    if (top) svg += `<text x="${bx + 17}" y="${y - 8}" text-anchor="middle" class="dg-idx">${pos}</text>`;
  }
  return svg;
}
const scene = (h, body) => `<svg viewBox="0 0 ${W} ${h}" role="img">${defs()}${body}</svg>`;
const S = (h, body, pt, en) => ({ svg: scene(h, body), cap: { pt, en } });

// ------------------------------------------------------------------ the drawings

const chars = (s, end = true) => [...s].map((c) => `'${c}'`).concat(end ? ["'\\0'"] : []);

function walk() {
  const s = 'hello';
  const items = chars(s);
  return items.map((v, i) => {
    const cls = Object.fromEntries(items.map((_, k) => [k, k < i ? 'done' : k === i ? (i === s.length ? 'endhi' : 'hi') : undefined]));
    const r = cells(100, 70, items, { cls });
    const body = box(10, 70, 'char *s', '•', '', 60) + arrow(`M64 90 L96 90`) + r.svg + ptr(r.cx(i), 70, 'i')
      + (i < s.length ? '' : label(r.cx(i) + 32, 95, '← fim', 'warn'));
    return i < s.length
      ? S(140, body, `<code>i = ${i}</code>: <code>s[i]</code> é <code>${v}</code>, que não é <code>'\\0'</code>: escreve-o e faz <code>i++</code>.`,
        `<code>i = ${i}</code>: <code>s[i]</code> is <code>${v}</code>, not <code>'\\0'</code>: write it and do <code>i++</code>.`)
      : S(140, body, `<code>i = ${i}</code>: <code>s[i]</code> é <code>'\\0'</code>, por isso <code>while (s[i])</code> pára. O <code>i</code> vale agora o tamanho da string.`,
        `<code>i = ${i}</code>: <code>s[i]</code> is <code>'\\0'</code>, so <code>while (s[i])</code> stops. <code>i</code> is now the length of the string.`);
  });
}

function copy() {
  const src = chars('abc');
  const steps = [];
  for (let i = 0; i <= 3; i++) {
    const dst = [0, 1, 2, 3].map((k) => (k < i ? src[k] : k === i && i === 3 ? "'\\0'" : k === i ? src[k] : ''));
    const r1 = cells(130, 40, src, { cls: { [i]: i === 3 ? 'endhi' : 'hi' }, idx: false });
    const r2 = cells(130, 120, dst, { cls: { [i]: i === 3 ? 'endhi' : 'new' } });
    const body = label(10, 66, 'src', 'name') + label(10, 146, 'dest', 'name') + r1.svg + r2.svg
      + arrow(`M${r1.cx(i)} 84 L${r2.cx(i)} 116`, i === 3 ? 'warn' : 'acc');
    steps.push(i < 3
      ? S(185, body, `<code>dest[${i}] = src[${i}];</code> e <code>i++</code>.`, `<code>dest[${i}] = src[${i}];</code> and <code>i++</code>.`)
      : S(185, body, `O ciclo pára no <code>'\\0'</code> do <code>src</code> sem o copiar: escreve-o tu, <code>dest[i] = '\\0';</code>. Sem ele, quem ler o <code>dest</code> não sabe onde acaba.`,
        `The loop stops at <code>src</code>'s <code>'\\0'</code> without copying it: write it yourself, <code>dest[i] = '\\0';</code>. Without it, whoever reads <code>dest</code> cannot tell where it ends.`));
  }
  return steps;
}

function pointer() {
  const frame = (x, title) => `<rect x="${x}" y="22" width="230" height="110" rx="10" class="dg-frame"/>${label(x + 12, 42, title, 'small')}`;
  const mk = (val, cls, showP, pCls) => frame(20, 'main') + frame(300, 'set_zero') + box(80, 70, 'int x', val, cls, 80)
    + (showP ? box(370, 70, 'int *n', '&x', '', 80) + arrow('M370 90 C 300 90, 250 90, 164 90', pCls) : '');
  return [
    S(150, mk('42', '', false), '<code>int x = 42;</code> vive no <code>main</code>.', '<code>int x = 42;</code> lives in <code>main</code>.'),
    S(150, mk('42', '', true, 'mut'), '<code>set_zero(&amp;x);</code>: a função recebe o <b>endereço</b> de <code>x</code>, não uma cópia do valor. O <code>n</code> aponta para o <code>x</code>.',
      '<code>set_zero(&amp;x);</code>: the function gets the <b>address</b> of <code>x</code>, not a copy of its value. <code>n</code> points to <code>x</code>.'),
    S(150, mk('0', 'hi', true, 'acc'), '<code>*n = 0;</code> escreve no sítio para onde <code>n</code> aponta: é o próprio <code>x</code> do <code>main</code> que muda.',
      '<code>*n = 0;</code> writes where <code>n</code> points: it is <code>main</code>\'s own <code>x</code> that changes.'),
  ];
}

function reverse() {
  const states = [['h', 'e', 'l', 'l', 'o', 0, 4], ['o', 'e', 'l', 'l', 'h', 1, 3], ['o', 'l', 'l', 'e', 'h', 2, 2]];
  return states.map(([...st], k) => {
    const [i, j] = st.slice(5);
    const items = st.slice(0, 5).map((c) => `'${c}'`).concat(["'\\0'"]);
    const done = (n) => n < i || n > j;
    const cls = Object.fromEntries(items.map((_, n) => [n, n === 5 ? undefined : n === i || n === j ? 'hi' : done(n) ? 'new' : undefined]));
    const r = cells(70, 80, items, { cls });
    let body = r.svg + ptr(r.cx(i) - (i === j ? 14 : 0), 80, 'i') + ptr(r.cx(j) + (i === j ? 14 : 0), 80, 'j', i === j ? 'acc' : 'warn');
    if (i < j) body += `<path d="M${r.cx(i)} 144 C ${r.cx(i)} 172, ${r.cx(j)} 172, ${r.cx(j)} 144" class="dg-line acc dash" marker-end="url(#dg-m-acc)" marker-start="url(#dg-m-acc)"/>`;
    const caps = [
      ['<code>i</code> no início, <code>j</code> no último carácter (<code>len - 1</code>, não o <code>\'\\0\'</code>). Troca <code>s[i]</code> com <code>s[j]</code>.', '<code>i</code> at the start, <code>j</code> on the last character (<code>len - 1</code>, not the <code>\'\\0\'</code>). Swap <code>s[i]</code> and <code>s[j]</code>.'],
      ['<code>i++</code>, <code>j--</code> e troca outra vez. As pontas já estão no sítio.', '<code>i++</code>, <code>j--</code> and swap again. The ends are already in place.'],
      ['<code>i</code> chegou a <code>j</code>: <code>while (i &lt; j)</code> pára. O do meio fica onde está, e a string está invertida.', '<code>i</code> reached <code>j</code>: <code>while (i &lt; j)</code> stops. The middle one stays put, and the string is reversed.'],
    ];
    return S(180, body, ...caps[k]);
  });
}

function fillback() {
  const order = [[4, "'\\0'"], [3, "'3'"], [2, "'2'"], [1, "'1'"], [0, "'-'"]];
  const caps = [
    ['<code>-123</code> tem 4 caracteres: <code>malloc(4 + 1)</code>. O <code>\'\\0\'</code> vai já para o fim, <code>str[4]</code>.', '<code>-123</code> has 4 characters: <code>malloc(4 + 1)</code>. The <code>\'\\0\'</code> goes to the end right away, <code>str[4]</code>.'],
    ['<code>n % 10</code> dá o último algarismo, <code>3</code>: <code>str[3] = \'0\' + 3</code>, e <code>n /= 10</code>.', '<code>n % 10</code> gives the last digit, <code>3</code>: <code>str[3] = \'0\' + 3</code>, and <code>n /= 10</code>.'],
    ['O mesmo com o <code>2</code>, uma casa para trás.', 'The same with the <code>2</code>, one cell back.'],
    ['E com o <code>1</code>. O <code>n</code> chegou a 0.', 'And with the <code>1</code>. <code>n</code> reached 0.'],
    ['Sobra a casa 0: como o número era negativo, leva o <code>\'-\'</code>.', 'Cell 0 is left: the number was negative, so it gets the <code>\'-\'</code>.'],
  ];
  return order.map(([pos], k) => {
    const items = ['', '', '', '', ''];
    const cls = {};
    for (let n = 0; n <= k; n++) { items[order[n][0]] = order[n][1]; cls[order[n][0]] = n === k ? (pos === 4 ? 'endhi' : 'hi') : 'new'; }
    const r = cells(100, 70, items, { cls });
    return S(140, box(10, 70, 'n', ['-123', '-123', '-12', '-1', '0'][k], '', 60) + r.svg + ptr(r.cx(pos), 70, `str[${pos}]`), ...caps[k]);
  });
}

function tab() {
  const mk = (focus) => {
    const words = ['ola', '42'];
    let body = box(10, 20, 'char **tab', '•', '', 90) + arrow('M100 40 L 136 40');
    [20, 70, 120].forEach((y, k) => {
      const on = focus && k === 1;
      body += `<rect x="140" y="${y}" width="130" height="${CH}" rx="6" class="dg-cell ${on ? 'hi' : ''}"/>`
        + `<text x="152" y="${y + 25}" class="dg-lab small">tab[${k}]</text>`
        + (k === 2 ? `<text x="230" y="${y + 26}" text-anchor="middle" class="dg-v end">NULL</text>` : `<circle cx="250" cy="${y + 20}" r="4" class="dg-dot ${on ? 'hi' : ''}"/>`);
      if (k < 2) {
        const r = cells(320, y, chars(words[k]), { idx: false, w: 44, cls: on ? { 0: 'hi' } : {} });
        body += r.svg + arrow(`M254 ${y + 20} L 316 ${y + 20}`, on ? 'acc' : 'mut');
      }
    });
    return body;
  };
  return [
    S(170, mk(false), '<code>tab</code> aponta para um array de <code>char *</code>; cada um aponta para uma string com o seu <code>\'\\0\'</code>. O último é <code>NULL</code>: é assim que se sabe onde o array acaba.',
      '<code>tab</code> points to an array of <code>char *</code>; each one points to a string with its own <code>\'\\0\'</code>. The last one is <code>NULL</code>: that is how you know where the array ends.'),
    S(170, mk(true), '<code>tab[1]</code> é a segunda string, <code>"42"</code>; <code>tab[1][0]</code> é o seu primeiro carácter, <code>\'4\'</code>. Reserva <code>malloc(sizeof(char *) * (n + 1))</code> para caber o <code>NULL</code>.',
      '<code>tab[1]</code> is the second string, <code>"42"</code>; <code>tab[1][0]</code> is its first character, <code>\'4\'</code>. Allocate <code>malloc(sizeof(char *) * (n + 1))</code> to fit the <code>NULL</code>.'),
  ];
}

function readBits() {
  return [
    S(110, bits(120, 40, 5, 'n', { note: '5' }), '<code>5</code> em binário é <code>00000101</code>: os bits 0 e 2 estão ligados (1 + 4).', '<code>5</code> in binary is <code>00000101</code>: bits 0 and 2 are on (1 + 4).'),
    S(160, bits(120, 40, 5, 'n', { note: '5', cls: (p) => (p === 2 ? 'hi' : '') }) + bits(120, 100, 1, 'n >> 2', { top: false, note: '1', cls: (p) => (p === 0 ? 'hi' : '') })
      + arrow('M330 78 C 360 86, 400 90, 420 98', 'acc'),
    '<code>n &gt;&gt; 2</code> desloca tudo 2 casas para a direita: o bit 2 fica na posição 0.', '<code>n &gt;&gt; 2</code> shifts everything 2 places right: bit 2 lands at position 0.'),
    S(160, bits(120, 40, 1, 'n >> 2', { note: '1', cls: (p) => (p === 0 ? 'hi' : '') }) + bits(120, 100, 1, '(n >> 2) & 1', { top: false, note: '1', cls: (p) => (p === 0 ? 'new' : 'off') }),
      '<code>&amp; 1</code> apaga todos menos o bit 0. Fica 1 ou 0: o bit 2 do <code>n</code>. Para os escrever do 7 ao 0: <code>write(1, &amp;"01"[(n &gt;&gt; i) &amp; 1], 1)</code> com <code>i</code> a descer.',
      '<code>&amp; 1</code> clears all but bit 0. You get 1 or 0: bit 2 of <code>n</code>. To print them from 7 to 0: <code>write(1, &amp;"01"[(n &gt;&gt; i) &amp; 1], 1)</code> with <code>i</code> counting down.'),
  ];
}

function setBit() {
  const swapCls = (top) => (p) => ((p >= 4) === top ? 'hi' : 'warnc');
  return [
    S(160, bits(120, 40, 0, 'n', { note: '0' }) + bits(120, 100, 8, '1 << 3', { top: false, note: '8', cls: (p) => (p === 3 ? 'hi' : '') }),
      '<code>1 &lt;&lt; 3</code> é um 1 empurrado 3 casas para a esquerda: só o bit 3 ligado (8).', '<code>1 &lt;&lt; 3</code> is a 1 pushed 3 places left: only bit 3 on (8).'),
    S(160, bits(120, 40, 8, 'n', { note: '8', cls: (p) => (p === 3 ? 'new' : '') }) + bits(120, 100, 9, 'n | 1', { top: false, note: '9', cls: (p) => (p === 0 ? 'hi' : p === 3 ? 'new' : '') }),
      '<code>n = n | (1 &lt;&lt; 3)</code> ligou o bit 3. Depois <code>n | 1</code> liga o bit 0 sem mexer nos outros: <code>|</code> só acende.',
      '<code>n = n | (1 &lt;&lt; 3)</code> turned bit 3 on. Then <code>n | 1</code> turns bit 0 on without touching the others: <code>|</code> only switches on.'),
    S(225, bits(120, 30, 65, 'octet', { note: "65 = 'A'", cls: swapCls(true) })
      + `<path d="M230 68 C 260 110, 360 110, 390 150" class="dg-line acc" marker-end="url(#dg-m-acc)"/><path d="M390 68 C 360 110, 260 110, 230 150" class="dg-line warn" marker-end="url(#dg-m-warn)"/>`
      + label(440, 100, 'octet >> 4', 'acc') + label(40, 100, 'octet << 4', 'warn')
      + bits(120, 156, 20, 'resultado', { top: false, note: '20', cls: swapCls(false) })
      + label(280, 216, '(octet >> 4) | (octet << 4)', 'code', 'middle'),
    'Para o <code>swap_bits</code>: a metade da esquerda desce 4 casas, a da direita sobe 4, e o <code>|</code> junta as duas.',
    'For <code>swap_bits</code>: the left half moves down 4 places, the right half up 4, and <code>|</code> joins them.'),
  ];
}

function list() {
  const steps = [];
  for (let at = 0; at <= 3; at++) {
    let body = box(10, 70, 'begin', '•', '', 60) + arrow('M70 90 L 96 90');
    const xs = [100, 240, 380];
    xs.forEach((x, k) => {
      const n = node(x, 70, ['a', 'b', 'c'][k], k === at ? 'hi' : k < at ? 'done' : '');
      body += n.svg + arrow(`M${n.dot[0] + 4} ${n.dot[1]} L ${k < 2 ? xs[k + 1] - 4 : 520} ${n.dot[1]}`);
    });
    body += label(524, 95, 'NULL', at === 3 ? 'warn' : 'small');
    body += ptr(at < 3 ? xs[at] + 48 : 540, 70, 'cur', at < 3 ? 'acc' : 'warn');
    body += label(10, 150, `count = ${at}`, 'code');
    steps.push(at < 3
      ? S(165, body, `<code>cur</code> está no nó <code>"${['a', 'b', 'c'][at]}"</code>: <code>count++</code> e <code>cur = cur-&gt;next;</code>.`, `<code>cur</code> is on node <code>"${['a', 'b', 'c'][at]}"</code>: <code>count++</code> and <code>cur = cur-&gt;next;</code>.`)
      : S(165, body, '<code>cur</code> é <code>NULL</code>: <code>while (cur)</code> pára. Contaste 3 nós, e não mexeste no <code>begin</code>.', '<code>cur</code> is <code>NULL</code>: <code>while (cur)</code> stops. You counted 3 nodes, and <code>begin</code> was not touched.'));
  }
  return steps;
}

function ptrptr() {
  const mk = (pushed) => {
    let body = label(10, 160, 't_list **begin_list', 'code') + box(20, 90, 'begin_list', '•', '', 60) + arrow('M80 110 L 166 110')
      + box(170, 90, '*begin_list', '•', pushed ? 'hi' : '', 60);
    const a = node(380, 90, 'a', '');
    body += a.svg + arrow(`M${a.dot[0] + 4} ${a.dot[1]} L 520 ${a.dot[1]}`) + label(524, 115, 'NULL', 'small');
    if (pushed) {
      const n = node(270, 14, 'new', 'new');
      body += n.svg + arrow(`M${n.dot[0] + 4} ${n.dot[1]} C 390 34, 410 60, 420 86`, 'acc') + arrow('M230 104 C 245 80, 255 60, 268 44', 'acc')
        + `<path d="M230 118 C 280 146, 340 146, 376 120" class="dg-line mut dash"/>`;
    } else body += arrow('M230 110 L 376 110');
    return body;
  };
  return [
    S(170, mk(false), '<code>begin_list</code> é o endereço da variável <code>begin</code> de quem te chamou. <code>*begin_list</code> é essa variável: o início da lista.',
      '<code>begin_list</code> is the address of the caller\'s <code>begin</code> variable. <code>*begin_list</code> is that variable: the start of the list.'),
    S(170, mk(true), '<code>new-&gt;next = *begin_list; *begin_list = new;</code> muda o <code>begin</code> lá fora. Com um <code>t_list *</code> só mudavas a tua cópia.',
      '<code>new-&gt;next = *begin_list; *begin_list = new;</code> changes the <code>begin</code> out there. With a <code>t_list *</code> you would only change your own copy.'),
  ];
}

function removeMid() {
  const mk = (k) => {
    let body = box(10, 80, '*begin', '•', '', 60) + arrow('M70 100 L 96 100');
    const a = node(100, 80, 'a', k === 0 ? 'hi' : '');
    const b = node(250, 80, 'b', k >= 1 ? 'bad' : k === 0 ? 'hi2' : '');
    const c = node(400, 80, 'c');
    body += a.svg + c.svg + arrow(`M${c.dot[0] + 4} ${c.dot[1]} L 530 ${c.dot[1]}`) + label(500, 135, 'NULL', 'small');
    if (k < 3) body += b.svg + arrow(`M${b.dot[0] + 4} ${b.dot[1]} L 396 ${b.dot[1]}`, 'mut', k >= 2);
    if (k < 2) body += arrow(`M${a.dot[0] + 4} ${a.dot[1]} L 246 ${a.dot[1]}`);
    else body += arrow(`M${a.dot[0]} ${a.dot[1] - 4} C 220 20, 400 20, 440 76`, 'acc');
    body += label(a.mid, 140, 'cur', 'acc', 'middle');
    if (k >= 1 && k < 3) body += label(b.mid, 140, 'tmp', 'bad', 'middle');
    if (k === 3) body += label(b.mid, 105, 'free(tmp)', 'bad', 'middle');
    return body;
  };
  return [
    S(160, mk(0), 'Queres apagar o <code>"b"</code>. Pára no nó <b>antes</b> dele (<code>cur</code>), porque é o <code>next</code> desse que tem de mudar.', 'You want to remove <code>"b"</code>. Stop on the node <b>before</b> it (<code>cur</code>): its <code>next</code> is what must change.'),
    S(160, mk(1), '<code>tmp = cur-&gt;next;</code> guarda o nó a apagar, senão perdes o endereço dele.', '<code>tmp = cur-&gt;next;</code> keeps the node to remove, or you lose its address.'),
    S(160, mk(2), '<code>cur-&gt;next = tmp-&gt;next;</code> liga o <code>"a"</code> ao <code>"c"</code>: o <code>"b"</code> sai da lista.', '<code>cur-&gt;next = tmp-&gt;next;</code> links <code>"a"</code> to <code>"c"</code>: <code>"b"</code> leaves the list.'),
    S(160, mk(3), 'Só agora <code>free(tmp);</code>. E <b>não</b> avances o <code>cur</code>: o novo <code>cur-&gt;next</code> ainda não foi verificado.', 'Only now <code>free(tmp);</code>. And do <b>not</b> move <code>cur</code> on: the new <code>cur-&gt;next</code> has not been checked yet.'),
  ];
}

function flood() {
  const grid = ['1100', '1001', '0011'];
  const order = [[0, 0], [0, 1], [1, 0]];
  const caps = [
    ['<code>fill(0, 0)</code>: a casa é <code>\'1\'</code>, a cor a pintar. Pinta-a com <code>\'F\'</code> e chama <code>fill</code> para as 4 vizinhas.', '<code>fill(0, 0)</code>: the cell is <code>\'1\'</code>, the colour to paint. Paint it <code>\'F\'</code> and call <code>fill</code> on its 4 neighbours.'],
    ['À direita, <code>(0, 1)</code> também é <code>\'1\'</code>: pinta e espalha. As vizinhas dela são <code>\'0\'</code> ou já <code>\'F\'</code>: essas chamadas voltam logo.', 'To the right, <code>(0, 1)</code> is <code>\'1\'</code> too: paint and spread. Its neighbours are <code>\'0\'</code> or already <code>\'F\'</code>: those calls return at once.'],
    ['Em baixo, <code>(1, 0)</code>: pinta. A zona acabou; o <code>\'1\'</code> em <code>(1, 3)</code> não toca nesta, por isso fica.', 'Below, <code>(1, 0)</code>: paint it. The zone is done; the <code>\'1\'</code> at <code>(1, 3)</code> does not touch this one, so it stays.'],
    ['Cada chamada pára se sair da grelha, ou se a casa não for da cor de partida. É isso que impede a recursão de ser infinita.', 'Each call stops if it leaves the grid, or if the cell is not the starting colour. That is what keeps the recursion from going on forever.'],
  ];
  return caps.map((cap, k) => {
    let body = '';
    const cur = order[Math.min(k, 2)];
    grid.forEach((row, y) => [...row].forEach((ch, x) => {
      const painted = order.slice(0, Math.min(k, 2) + 1).some(([py, px]) => py === y && px === x);
      const isCur = k < 3 && cur[0] === y && cur[1] === x;
      const cls = isCur ? 'hi' : painted ? 'new' : ch === '1' ? 'warnc' : '';
      body += `<rect x="${160 + x * 50}" y="${20 + y * 46}" width="44" height="40" rx="6" class="dg-cell ${cls}"/><text x="${182 + x * 50}" y="${46 + y * 46}" text-anchor="middle" class="dg-v ${cls}">${painted ? 'F' : ch}</text>`;
    }));
    for (let x = 0; x < 4; x++) body += `<text x="${182 + x * 50}" y="12" text-anchor="middle" class="dg-idx">${x}</text>`;
    for (let y = 0; y < 3; y++) body += `<text x="148" y="${46 + y * 46}" text-anchor="middle" class="dg-idx">${y}</text>`;
    body += label(380, 60, 'y = linha', 'small') + label(380, 80, 'x = coluna', 'small');
    return S(160, body, ...cap);
  });
}

const DIAGRAMS = {
  walk, copy, pointer, reverse, fillback, tab, bits: readBits, setbit: setBit, list, ptrptr, removemid: removeMid, recur: flood,
};

// ------------------------------------------------------------------ frames
// The exercises' drawings (exdiagrams.js) are lists of frames: a snapshot of the program's
// state, drawn top to bottom. A frame can have:
//   vars: [{ name, value, cls }]                       variables, in a row of boxes
//   rows: [{ name, s, hi: { i: cls }, ptrs: [{ at, name, cls }], end, idx }]
//         a string (s: string or array of cells), with '\0' at the end unless end === false
//   bits: [{ name, n, note, hi: { pos: cls } }]       8 bits of n
//   list: { nodes: [{ v, cls }], ptrs: [{ at, name, cls }], begin, links: { from: to } }
//   grid: { rows: [strings], hi: { 'y,x': cls } }
//   tab:  [strings]                                   a char ** with its NULL
//   out:  what the program has written (stdout, shown as cat -e)
//   ret:  what the function returns
//   cap:  { pt, en }

const shown = (c) => (c === ' ' ? '·' : c === '\t' ? '⇥' : c === '\0' ? '\\0' : c);

export function frameSvg(fr) {
  let y = 8;
  let body = '';
  if (fr.vars?.length) {
    y += 18;
    let x = 10;
    for (const v of fr.vars) {
      const w = Math.max(56, String(v.value).length * 10 + 24, v.name.length * 7.5 + 12);
      body += box(x, y, v.name, v.value, v.cls ?? '', w);
      x += w + 14;
    }
    y += CH + 14;
  }
  for (const r of fr.rows ?? []) {
    const cellsArr = Array.isArray(r.s) ? r.s.map(String) : [...r.s].concat(r.end === false ? [] : ['\0']);
    const n = Math.max(cellsArr.length, 1);
    const need = Math.max(...cellsArr.map((c) => c.length)) * 8 + 14;
    const w = Math.min(Math.floor((W - 112) / n) - 4, Math.max(40, need));
    const g = 4;
    if (r.ptrs?.length) y += 46;
    const cx = (i) => 110 + i * (w + g) + w / 2;
    body += label(10, y + 23, r.name ?? '', 'name');
    cellsArr.forEach((c, i) => {
      const cls = r.hi?.[i] ?? (c === '\0' ? 'end' : c === '' ? 'empty' : '');
      body += `<rect x="${110 + i * (w + g)}" y="${y}" width="${w}" height="36" rx="5" class="dg-cell ${cls}"/>`
        + `<text x="${cx(i)}" y="${y + 23}" text-anchor="middle" class="dg-v ${cls} ${c === '\0' ? 'end' : ''}" ${w < 30 || c.length > 2 ? 'style="font-size:12px"' : ''}>${esc(shown(c))}</text>`;
      if (r.idx) body += `<text x="${cx(i)}" y="${y + 50}" text-anchor="middle" class="dg-idx">${i}</text>`;
    });
    const seen = {};
    for (const pt of r.ptrs ?? []) {
      const k = pt.at;
      const off = seen[k] = (seen[k] ?? -1) + 1;
      const px = k >= cellsArr.length ? 110 + k * (w + g) + w / 2 : cx(k);
      body += ptr(px + off * 16 - (r.ptrs.filter((q) => q.at === k).length - 1) * 8, y, pt.name, pt.cls ?? 'acc');
    }
    y += 36 + (r.idx ? 22 : 12);
  }
  (fr.bits ?? []).forEach((b, k) => {
    if (k === 0) y += 14;
    body += bits(120, y, b.n, b.name, { top: k === 0, note: b.note ?? String(b.n), cls: (pos) => b.hi?.[pos] ?? '' });
    y += 44;
  });
  if (fr.list) {
    const L = fr.list;
    y += L.ptrs?.length ? 50 : 10;
    const x0 = L.begin ? 100 : 20;
    if (L.begin) body += box(10, y, L.begin, '•', '', 60) + arrow(`M70 ${y + 20} L ${x0 - 4} ${y + 20}`);
    const step = Math.min(140, Math.floor((W - x0 - 70) / Math.max(1, L.nodes.length)));
    const xs = L.nodes.map((_, k) => x0 + k * step);
    L.nodes.forEach((nd, k) => {
      const nn = node(xs[k], y, nd.v, nd.cls ?? '');
      body += nn.svg;
      const to = L.links?.[k] ?? (k + 1);
      if (to === null) return;
      if (to === k + 1 || to >= L.nodes.length) {
        const end = to < L.nodes.length ? xs[to] - 4 : xs[k] + 96 + 34;
        body += arrow(`M${nn.dot[0] + 4} ${nn.dot[1]} L ${end} ${nn.dot[1]}`, nd.link ?? 'mut', nd.dash);
        if (to >= L.nodes.length) body += label(end + 4, y + 24, 'NULL', 'small');
      } else body += arrow(`M${nn.dot[0]} ${nn.dot[1] - 4} C ${nn.dot[0] + 40} ${y - 34}, ${xs[to] + 20} ${y - 34}, ${xs[to] + 40} ${y - 4}`, 'acc');
    });
    for (const pt of L.ptrs ?? []) body += ptr(pt.at >= L.nodes.length ? xs[L.nodes.length - 1] + 140 : xs[pt.at] + 48, y, pt.name, pt.cls ?? 'acc');
    y += CH + 14;
  }
  if (fr.grid) {
    fr.grid.rows.forEach((row, gy) => [...row].forEach((ch, gx) => {
      const cls = fr.grid.hi?.[`${gy},${gx}`] ?? '';
      body += `<rect x="${140 + gx * 44}" y="${y + gy * 40}" width="40" height="36" rx="5" class="dg-cell ${cls}"/><text x="${160 + gx * 44}" y="${y + gy * 40 + 23}" text-anchor="middle" class="dg-v ${cls}">${esc(ch)}</text>`;
    }));
    for (let gy = 0; gy < fr.grid.rows.length; gy++) body += `<text x="126" y="${y + gy * 40 + 23}" text-anchor="middle" class="dg-idx">${gy}</text>`;
    y += fr.grid.rows.length * 40 + 8;
  }
  if (fr.tab) {
    fr.tab.concat([null]).forEach((wd, k) => {
      body += label(10, y + 20, `tab[${k}]`, 'small');
      if (wd === null) body += `<text x="110" y="${y + 20}" class="dg-v end" style="font-size:13px">NULL</text>`;
      else [...wd, '\0'].forEach((c, i) => {
        body += `<rect x="${110 + i * 30}" y="${y + 2}" width="26" height="26" rx="4" class="dg-cell ${c === '\0' ? 'end' : 'new'}"/><text x="${123 + i * 30}" y="${y + 20}" text-anchor="middle" class="dg-v ${c === '\0' ? 'end' : 'new'}" style="font-size:12px">${esc(shown(c))}</text>`;
      });
      y += 32;
    });
    y += 6;
  }
  if (fr.out !== undefined || fr.ret !== undefined) {
    y += 4;
    if (fr.out !== undefined) {
      let txt = fr.out.replace(/\n/g, '$');
      if (txt.length > 52) txt = '…' + txt.slice(-51);
      body += `<rect x="10" y="${y}" width="${fr.ret !== undefined ? 360 : 540}" height="30" rx="6" class="dg-term"/>`
        + `<text x="20" y="${y + 20}" class="dg-lab small">stdout</text><text x="76" y="${y + 20}" class="dg-out">${esc(txt.replace(/ /g, '·'))}<tspan class="dg-caret">▌</tspan></text>`;
    }
    if (fr.ret !== undefined) {
      const x = fr.out !== undefined ? 380 : 10;
      body += `<rect x="${x}" y="${y}" width="170" height="30" rx="6" class="dg-ret"/><text x="${x + 10}" y="${y + 20}" class="dg-lab code">return ${esc(String(fr.ret))}</text>`;
    }
    y += 38;
  }
  return { svg: scene(y + 4, body), cap: fr.cap };
}

const cache = new Map();
const pos = new Map(); // the step each drawing was left on
let EX = null; // the exercises' drawings, loaded when first needed
function steps(id) {
  if (!cache.has(id)) cache.set(id, id.startsWith('ex:') ? EX[id.slice(3)]().map(frameSvg) : DIAGRAMS[id]());
  return cache.get(id);
}
const known = (id) => (id.startsWith('ex:') ? !!EX?.[id.slice(3)] : !!DIAGRAMS[id]);

// The horizontal extent of a drawing's content over all its steps, so the drawing can be
// cropped to it (bigger on a phone) with the same scale on every step.
const fits = new Map();
function fit(id, all) {
  if (fits.has(id)) return fits.get(id);
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:560px;visibility:hidden';
  probe.className = 'diagram';
  probe.innerHTML = all.map((st) => st.svg).join('');
  document.body.append(probe);
  let x0 = Infinity; let x1 = -Infinity;
  for (const svg of probe.querySelectorAll('svg')) {
    const b = svg.getBBox();
    if (b.width) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.width); }
  }
  probe.remove();
  const f = Number.isFinite(x0) ? { x: Math.max(0, Math.floor(x0) - 8), w: Math.min(W, Math.ceil(x1) + 8) - Math.max(0, Math.floor(x0) - 8) } : null;
  fits.set(id, f);
  return f;
}

function draw(el) {
  const all = steps(el.dataset.diagram);
  const i = Math.max(0, Math.min(all.length - 1, Number(el.dataset.step ?? 0)));
  el.dataset.step = i;
  pos.set(el.dataset.diagram, i);
  const st = all[i];
  const many = all.length > 1;
  el.innerHTML = `${st.svg}<div class="dg-cap"><span>${st.cap[lang] ?? st.cap.pt}</span>
    ${many ? `<span class="dg-nav"><button type="button" class="dg-btn" data-dg="-1" ${i === 0 ? 'disabled' : ''} aria-label="◀">◀</button>
      <span class="dg-dots">${all.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>
      <button type="button" class="dg-btn ${i < all.length - 1 ? 'primary' : ''}" data-dg="1" ${i === all.length - 1 ? 'disabled' : ''} aria-label="▶">▶</button></span>` : ''}</div>`;
  const f = fit(el.dataset.diagram, all);
  const svg = el.querySelector('svg');
  if (f && svg) {
    const h = svg.viewBox.baseVal.height;
    svg.setAttribute('viewBox', `${f.x} 0 ${f.w} ${h}`);
    svg.style.maxWidth = `${Math.round(f.w * 1.3)}px`; // not much bigger than drawn on a computer
  }
}

/** Draw the diagrams under root that are not drawn yet. */
export function mountDiagrams(root) {
  for (const el of root.querySelectorAll('.diagram[data-diagram]')) {
    if (!EX && el.dataset.diagram.startsWith('ex:')) {
      import('./exdiagrams.js').then((m) => { EX = m.EX_DIAGRAMS; mountDiagrams(root); });
      continue;
    }
    if (el.dataset.lang === lang || !known(el.dataset.diagram)) continue;
    el.dataset.lang = lang;
    if (el.dataset.step === undefined) el.dataset.step = pos.get(el.dataset.diagram) ?? 0;
    draw(el);
  }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('.dg-btn');
  if (!b) return;
  const el = b.closest('.diagram');
  el.dataset.step = Number(el.dataset.step) + Number(b.dataset.dg);
  draw(el);
  el.querySelector(`.dg-btn[data-dg="${b.dataset.dg}"]:not([disabled])`)?.focus();
});

/** The drawing's place in a lesson. */
export const diagramHtml = (id) => (DIAGRAMS[id] ? `<div class="diagram" data-diagram="${id}"></div>` : '');
/** The drawing of an exercise (in the learn view). */
export const exDiagramHtml = (id) => `<div class="diagram ex-diagram" data-diagram="ex:${id}"></div>`;
