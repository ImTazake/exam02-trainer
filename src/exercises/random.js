// Random tests: for each exercise, a generator of argument lists, so that grademe does not always run the
// same tests. The expected output still comes from the exercise's ref(args).
// Inputs stay inside what the subject promises (ASCII text, values that fit in an int, small sizes).

/** Small seeded PRNG (xorshift32), so a failing run can be reproduced from its seed. */
export class Gen {
  constructor(seed) { this.s = (seed >>> 0) || 0x9e3779b9; }
  next() {
    let s = this.s;
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    this.s = s;
    return s / 4294967296;
  }
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[this.int(0, list.length - 1)]; }
  str(len, alphabet) { let s = ''; for (let i = 0; i < len; i++) s += this.pick(alphabet); return s; }
  int32() {
    if (this.chance(0.1)) return this.pick([0, 1, -1, 2147483647, -2147483648]);
    const big = this.chance(0.5);
    return big ? this.int(-2147483648, 2147483647) : this.int(-1000, 1000);
  }
  /** Words separated by runs of spaces/tabs, sometimes with blanks at the ends. */
  sentence({ alphabet = WORD, maxWords = 7, blanks = ' \t', maxLen = 8 } = {}) {
    const n = this.int(0, maxWords);
    const gap = () => this.str(this.chance(0.6) ? 1 : this.int(1, 5), this.chance(0.8) ? ' ' : blanks);
    let s = this.chance(0.3) ? gap() : '';
    for (let i = 0; i < n; i++) {
      s += this.str(this.int(1, maxLen), alphabet);
      if (i + 1 < n) s += gap();
    }
    if (this.chance(0.3)) s += gap();
    return s;
  }
  /** Mostly `main`, sometimes the wrong number of arguments. */
  argc(main, wrong = 0.12) {
    if (!this.chance(wrong)) return main;
    return this.chance(0.5) ? [] : [...main, this.sentence({ maxWords: 2 })];
  }
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = LOWER.toUpperCase();
const DIGITS = '0123456789';
const PUNCT = '.,;:!?-_\'*()#/';
export const WORD = LOWER + LOWER + UPPER + DIGITS + PUNCT;

const sentence1 = (g) => g.argc([g.sentence()]);
const nums = (g, n, a, b) => Array.from({ length: n }, () => String(g.int(a, b)));
const letters = (g, len, set = 'abcdefgh') => g.str(len, set);

/** Interleave the characters of `s` into random filler (keeps their order). */
function hideIn(g, s, filler) {
  let out = '';
  for (const c of s) out += g.str(g.int(0, 3), filler) + c;
  return out + g.str(g.int(0, 3), filler);
}

export const generators = {
  // ---- level 1
  first_word: sentence1,
  ft_strlen: (g) => [g.sentence()],
  ft_putstr: (g) => [g.sentence()],
  ft_strcpy: (g) => [g.sentence()],
  ft_swap: (g) => [String(g.int32()), String(g.int32())],
  repeat_alpha: sentence1,
  rev_print: sentence1,
  rot_13: sentence1,
  rotone: sentence1,
  search_and_replace: (g) => {
    const s = g.sentence({ alphabet: 'abcdeABCDE .' });
    const a = g.chance(0.85) ? g.pick('abcde') : g.str(g.int(0, 3), 'abc');
    const b = g.chance(0.85) ? g.pick('xyzXYZ!') : g.str(g.int(0, 3), 'xyz');
    return g.argc([s, a, b]);
  },
  ulstr: sentence1,

  // ---- level 2
  alpha_mirror: sentence1,
  inter: (g) => g.argc([letters(g, g.int(0, 12), 'abcdefghij12 '), letters(g, g.int(0, 20), 'abcdefghij12 ')]),
  last_word: sentence1,
  ft_atoi: (g) => {
    const ws = g.str(g.int(0, 3), ' \t\n\v\f\r ');
    const sign = g.chance(0.9) ? g.pick(['', '', '-', '+']) : g.pick(['--', '+-', '-+']);
    const n = Math.abs(g.int32());
    const digits = g.chance(0.95) ? String(n === 2147483648 ? 2147483647 : n) : '';
    const tail = g.chance(0.4) ? g.str(g.int(1, 4), 'ab -+ ') : '';
    return [ws + sign + digits + tail];
  },
  camel_to_snake: (g) => {
    let s = letters(g, g.int(1, 6), LOWER);
    for (let i = g.int(0, 4); i > 0; i--) s += g.pick(UPPER) + letters(g, g.int(0, 5), LOWER);
    return g.argc([s]);
  },
  do_op: (g) => {
    const op = g.pick(['+', '-', '*', '/', '%']);
    const a = g.int(-10000, 10000);
    let b = g.int(-10000, 10000);
    if ((op === '/' || op === '%') && b === 0) b = 7;
    return g.argc([String(a), op, String(b)]);
  },
  ft_strcmp: (g) => {
    const a = g.sentence({ alphabet: 'abcAB ', maxWords: 3 });
    let b = a;
    if (g.chance(0.7) && a.length) {
      const i = g.int(0, a.length - 1);
      b = g.chance(0.5) ? a.slice(0, i) : a.slice(0, i) + g.pick('abcAB z') + a.slice(i + 1);
    }
    return g.chance(0.5) ? [a, b] : [b, a];
  },
  ft_strcspn: (g) => [letters(g, g.int(0, 12), 'abcdefgh '), letters(g, g.int(0, 4), 'abcdefghxyz')],
  ft_strdup: (g) => [g.sentence()],
  ft_strpbrk: (g) => [letters(g, g.int(0, 12), 'abcdefgh '), letters(g, g.int(0, 4), 'abcdefghxyz')],
  ft_strrev: (g) => [g.sentence()],
  ft_strspn: (g) => [letters(g, g.int(0, 12), 'abcdef'), letters(g, g.int(0, 5), 'abcdef')],
  is_power_of_2: (g) => {
    const k = g.int(0, 31);
    const p = 2 ** k;
    const n = g.pick([p, p, p + 1, p - 1, p * 3, g.int(0, 4294967295)]);
    return [String(Math.max(0, Math.min(n, 4294967295)))];
  },
  max: (g) => nums(g, g.int(1, 12), -100000, 100000),
  print_bits: (g) => [String(g.int(0, 255))],
  reverse_bits: (g) => [String(g.int(0, 255))],
  snake_to_camel: (g) => {
    const n = g.int(1, 5);
    return g.argc([Array.from({ length: n }, () => letters(g, g.int(1, 6), LOWER)).join('_')]);
  },
  swap_bits: (g) => [String(g.int(0, 255))],
  union: (g) => g.argc([letters(g, g.int(0, 12), 'abcdefghij12 '), letters(g, g.int(0, 20), 'abcdefghij12 ')]),
  wdmatch: (g) => {
    const s1 = letters(g, g.int(1, 6), 'abcdef ');
    const s2 = g.chance(0.5) ? hideIn(g, s1, 'abcdefxyz ') : letters(g, g.int(0, 15), 'abcdefxyz ');
    return g.argc([s1, s2]);
  },

  // ---- level 3
  epur_str: sentence1,
  pgcd: (g) => g.argc([String(g.int(1, 100000)), String(g.int(1, 100000))]),
  ft_range: (g) => nums(g, 2, -50, 50),
  add_prime_sum: (g) => g.argc([String(g.chance(0.9) ? g.int(0, 3000) : g.int(-50, 0))]),
  expand_str: sentence1,
  ft_atoi_base: (g) => {
    const base = g.int(2, 16);
    let s = Math.abs(g.int(-1000000, 1000000)).toString(base);
    s = [...s].map((c) => (g.chance(0.5) ? c.toUpperCase() : c)).join('');
    if (g.chance(0.3)) s = '-' + s;
    if (g.chance(0.2)) s += g.pick(['z', 'g', ' 1', '-']);
    return [s, String(base)];
  },
  ft_list_size: (g) => Array.from({ length: g.int(0, 10) }, () => letters(g, g.int(1, 4), LOWER)),
  ft_rrange: (g) => nums(g, 2, -50, 50),
  hidenp: (g) => {
    const s1 = letters(g, g.int(0, 6), 'abcdef');
    const s2 = g.chance(0.5) ? hideIn(g, s1, 'abcdefxyz.;') : letters(g, g.int(0, 15), 'abcdefxyz.;');
    return g.argc([s1, s2]);
  },
  lcm: (g) => [String(g.int(0, 1000)), String(g.int(0, 1000))],
  paramsum: (g) => Array.from({ length: g.int(0, 20) }, () => letters(g, g.int(0, 3), LOWER)),
  print_hex: (g) => g.argc([String(g.chance(0.5) ? g.int(0, 4096) : g.int(0, 2147483647))]),
  rstr_capitalizer: (g) => Array.from({ length: g.int(0, 3) }, () => g.sentence()),
  str_capitalizer: (g) => Array.from({ length: g.int(0, 3) }, () => g.sentence()),
  tab_mult: (g) => g.argc([String(g.chance(0.5) ? g.int(0, 100) : g.int(0, 200000000))]),

  // ---- level 4
  ft_itoa: (g) => [String(g.int32())],
  ft_split: (g) => [g.sentence({ blanks: ' \t\n' })],
  rev_wstr: (g) => g.argc([g.sentence({ blanks: ' ' })]),
  flood_fill: (g) => {
    const w = g.int(1, 8);
    const h = g.int(1, 6);
    const set = g.pick(['01', 'ab', 'ab ']);
    const rows = Array.from({ length: h }, () => g.str(w, set));
    return [String(g.int(0, w - 1)), String(g.int(0, h - 1)), ...rows];
  },
  fprime: (g) => g.argc([String(g.chance(0.2) ? g.int(1, 20) : g.int(2, 1000000))]),
  ft_list_foreach: (g) => Array.from({ length: g.int(0, 8) }, () => letters(g, g.int(1, 5), LOWER)),
  ft_list_remove_if: (g) => [g.pick('abcd'), ...Array.from({ length: g.int(0, 8) }, () => g.pick('abc'))],
  options: (g) => {
    const opt = () => {
      if (g.chance(0.15)) return letters(g, g.int(1, 3), 'abc');
      const set = g.chance(0.85) ? 'abcdefgijklmnopqrstuvwxyz' : 'abcdefghijkABC%1';
      return '-' + letters(g, g.int(0, 5), set);
    };
    return Array.from({ length: g.int(0, 4) }, opt);
  },
  rostring: (g) => (g.chance(0.85) ? [g.sentence()] : [g.sentence(), g.sentence({ maxWords: 2 })]),
  sort_int_tab: (g) => nums(g, g.int(0, 12), -1000, 1000),
  sort_list: (g) => [g.pick(['asc', 'desc']), ...nums(g, g.int(1, 10), -1000, 1000)],
};

/** `count` random argument lists for an exercise (none if it has no generator, e.g. fizzbuzz). */
export function randomTests(id, seed, count) {
  const gen = generators[id];
  if (!gen) return [];
  const g = new Gen(seed);
  return Array.from({ length: count }, () => gen(g));
}
