// More trail lessons: words, numbers, memory, bits, lists and recursion
// (the techniques the exam's levels 3 and 4 need). Same format as lessons.js.
import { h, NBR, PROGRAM, fn, NODE, LIST_MAIN } from './helpers.js';

const blank = (c) => c === ' ' || c === '\t';
const wordsOf = (s) => s.split(/[ \t]+/).filter(Boolean);
const lib = (head, body) => `#include <stdlib.h>\n\n${head}\n{\n${body}}\n`;

// a main that prints the function's int result for each argument
const eachInt = (proto, call) => `#include <unistd.h>
#include <stdlib.h>
${proto};
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t{
\t\tput_nbr_t(${call});
\t\twrite(1, "\\n", 1);
\t\ti++;
\t}
\treturn (0);
}
`;

export const MORE = {
  // ---------------------------------------------------------------- words
  words: {
    rate: [2, 'logic'],
    title: { pt: 'Onde começa uma palavra', en: 'Where a word starts' },
    body: {
      pt: h`<p>Uma palavra começa num carácter que não é espaço e que é o primeiro da string <b>ou</b> vem depois de um espaço:</p>
<pre>if (!is_blank(s[i]) &amp;&amp; (i == 0 || is_blank(s[i - 1])))
	/* começa aqui uma palavra */</pre>
<p>Com isto contas palavras, escreves a primeira letra de cada uma em maiúscula, ou pões um separador antes de cada palavra menos a primeira.</p>`,
      en: h`<p>A word starts at a character that is not a space and is the first of the string <b>or</b> comes after a space:</p>
<pre>if (!is_blank(s[i]) &amp;&amp; (i == 0 || is_blank(s[i - 1])))
	/* a word starts here */</pre>
<p>With this you count words, capitalise the first letter of each one, or put a separator before every word except the first.</p>`,
    },
    task: {
      pt: h`Escreve <code>count_words</code>: devolve quantas palavras (separadas por espaços ou tabs) tem <code>s</code>.`,
      en: h`Write <code>count_words</code>: return how many words (separated by spaces or tabs) <code>s</code> has.`,
    },
    kind: 'function',
    starter: fn('int\tcount_words(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tcount_words(char *s);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(count_words(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world'], ['  one  two\tthree  '], [''], ['    '], ['x']],
    ref: (a) => `${wordsOf(a[0]).length}\n`,
    solution: fn('int\tcount_words(char *s)', `\tint\ti;
\tint\tn;

\ti = 0;
\tn = 0;
\twhile (s[i])
\t{
\t\tif (s[i] != ' ' && s[i] != '\\t'
\t\t\t&& (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\\t'))
\t\t\tn++;
\t\ti++;
\t}
\treturn (n);
`),
  },

  sep: {
    rate: [1, 'logic'],
    title: { pt: 'Separador só entre elementos', en: 'A separator only between items' },
    body: {
      pt: h`<p>Para escrever <code>a, b, c</code> sem vírgula a mais no fim, escreves o separador <b>antes</b> de cada elemento, menos do primeiro:</p>
<pre>i = 1;
while (i &lt; argc)
{
	if (i &gt; 1)
		write(1, ", ", 2);
	put_str(argv[i]);
	i++;
}</pre>
<p>É o truque do <code>epur_str</code> e do <code>expand_str</code>: o espaço vem antes de cada palavra que não é a primeira.</p>`,
      en: h`<p>To write <code>a, b, c</code> with no extra comma at the end, write the separator <b>before</b> each item except the first:</p>
<pre>i = 1;
while (i &lt; argc)
{
	if (i &gt; 1)
		write(1, ", ", 2);
	put_str(argv[i]);
	i++;
}</pre>
<p>It's the trick in <code>epur_str</code> and <code>expand_str</code>: the space comes before every word that isn't the first.</p>`,
    },
    task: {
      pt: h`Escreve todos os argumentos separados por <code>", "</code> (vírgula e espaço), seguidos de <code>\n</code>. Sem argumentos, só <code>\n</code>.`,
      en: h`Write all the arguments separated by <code>", "</code> (comma and space), followed by <code>\n</code>. With no arguments, only <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['a', 'b', 'c'], ['one'], [], ['hello world', '42']],
    ref: (a) => `${a.join(', ')}\n`,
    solution: `#include <unistd.h>

void\tput_str(char *s)
{
\twhile (*s)
\t\twrite(1, s++, 1);
}

int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t{
\t\tif (i > 1)
\t\t\twrite(1, ", ", 2);
\t\tput_str(argv[i]);
\t\ti++;
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  wordedge: {
    rate: [2, 'logic'],
    title: { pt: 'Onde acaba uma palavra', en: 'Where a word ends' },
    body: {
      pt: h`<p>É o espelho de «onde começa»: uma palavra acaba num carácter que não é espaço e que é seguido de um espaço <b>ou</b> do fim da string.</p>
<pre>if (!is_blank(s[i]) &amp;&amp; (is_blank(s[i + 1]) || s[i + 1] == '\0'))</pre>
<p>Ler <code>s[i + 1]</code> é seguro enquanto <code>s[i]</code> não é o <code>'\0'</code>: no pior caso lês o próprio <code>'\0'</code>.</p>`,
      en: h`<p>It's the mirror of "where a word starts": a word ends at a character that is not a space and is followed by a space <b>or</b> the end of the string.</p>
<pre>if (!is_blank(s[i]) &amp;&amp; (is_blank(s[i + 1]) || s[i + 1] == '\0'))</pre>
<p>Reading <code>s[i + 1]</code> is safe as long as <code>s[i]</code> isn't the <code>'\0'</code>: at worst you read the <code>'\0'</code> itself.</p>`,
    },
    task: {
      pt: h`Escreve <code>is_word_end</code>: devolve 1 se <code>s[i]</code> for a última letra de uma palavra, e 0 se não for. O teste escreve um 0 ou 1 por carácter.`,
      en: h`Write <code>is_word_end</code>: return 1 if <code>s[i]</code> is the last letter of a word, and 0 if not. The test prints a 0 or 1 per character.`,
    },
    kind: 'function',
    starter: fn('int\tis_word_end(char *s, int i)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tis_word_end(char *s, int i);
int\tmain(int argc, char **argv)
{
\tint\ti;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t\twrite(1, is_word_end(argv[1], i++) ? "1" : "0", 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world'], ['  ab  c '], ['x'], ['a\tb']],
    ref: (a) => `${[...a[0]].map((c, i) => (!blank(c) && (i + 1 === a[0].length || blank(a[0][i + 1])) ? '1' : '0')).join('')}\n`,
    solution: fn('int\tis_word_end(char *s, int i)', `\tif (s[i] == ' ' || s[i] == '\\t' || !s[i])
\t\treturn (0);
\treturn (s[i + 1] == ' ' || s[i + 1] == '\\t' || !s[i + 1]);
`),
  },

  wordstart: {
    rate: [3, 'logic'],
    title: { pt: 'Voltar ao início da palavra', en: 'Going back to the start of a word' },
    body: {
      pt: h`<p>Para escrever as palavras de trás para a frente (<code>rev_wstr</code>, <code>rostring</code>), andas do fim para o início. Quando chegas ao fim de uma palavra, recuas até ao seu início:</p>
<pre>start = end;
while (start &gt; 0 &amp;&amp; !is_blank(s[start - 1]))
	start--;
/* a palavra vai de start a end */</pre>
<p>Depois escreves de <code>start</code> a <code>end</code> pela ordem normal e continuas a recuar a partir de <code>start - 1</code>.</p>`,
      en: h`<p>To write the words back to front (<code>rev_wstr</code>, <code>rostring</code>), walk from the end to the start. When you reach the end of a word, step back to its start:</p>
<pre>start = end;
while (start &gt; 0 &amp;&amp; !is_blank(s[start - 1]))
	start--;
/* the word goes from start to end */</pre>
<p>Then write from <code>start</code> to <code>end</code> in normal order and go on stepping back from <code>start - 1</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>word_start</code>: <code>s[end]</code> é uma letra de uma palavra; devolve a posição da primeira letra dessa palavra.`,
      en: h`Write <code>word_start</code>: <code>s[end]</code> is a letter of a word; return the position of that word's first letter.`,
    },
    kind: 'function',
    starter: fn('int\tword_start(char *s, int end)', '\t\n\treturn (end);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tword_start(char *s, int end);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(word_start(argv[1], atoi(argv[2])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world', '10'], ['hello world', '4'], ['a b', '2'], ['  xy', '3'], ['one\ttwo', '5']],
    ref: (a) => {
      let i = Number(a[1]);
      while (i > 0 && !blank(a[0][i - 1])) i--;
      return `${i}\n`;
    },
    solution: fn('int\tword_start(char *s, int end)', `\twhile (end > 0 && s[end - 1] != ' ' && s[end - 1] != '\\t')
\t\tend--;
\treturn (end);
`),
  },

  // ---------------------------------------------------------------- numbers
  gcd: {
    rate: [3, 'math'],
    title: { pt: 'Máximo divisor comum (Euclides)', en: 'Greatest common divisor (Euclid)' },
    body: {
      pt: h`<p>O algoritmo de Euclides: o divisor comum de <code>a</code> e <code>b</code> é o mesmo que o de <code>b</code> e <code>a % b</code>. Repetes até o resto ser 0:</p>
<pre>while (b != 0)
{
	r = a % b;
	a = b;
	b = r;
}
/* a é o máximo divisor comum */</pre>
<p>42 e 10: (42, 10) → (10, 2) → (2, 0), por isso dá 2. E o mínimo múltiplo comum (<code>lcm</code>) sai daqui: <code>a / gcd(a, b) * b</code> (divide primeiro, para não passar o limite do <code>int</code>).</p>`,
      en: h`<p>Euclid's algorithm: the common divisor of <code>a</code> and <code>b</code> is the same as that of <code>b</code> and <code>a % b</code>. Repeat until the remainder is 0:</p>
<pre>while (b != 0)
{
	r = a % b;
	a = b;
	b = r;
}
/* a is the greatest common divisor */</pre>
<p>42 and 10: (42, 10) → (10, 2) → (2, 0), so it's 2. The least common multiple (<code>lcm</code>) comes from it: <code>a / gcd(a, b) * b</code> (divide first, so you don't go past the <code>int</code> limit).</p>`,
    },
    task: {
      pt: h`Escreve <code>gcd</code>, que devolve o máximo divisor comum de <code>a</code> e <code>b</code>.`,
      en: h`Write <code>gcd</code>, which returns the greatest common divisor of <code>a</code> and <code>b</code>.`,
    },
    kind: 'function',
    starter: fn('unsigned int\tgcd(unsigned int a, unsigned int b)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
unsigned int\tgcd(unsigned int a, unsigned int b);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(gcd(atoi(argv[1]), atoi(argv[2])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['42', '10'], ['14', '77'], ['17', '3'], ['0', '5'], ['12', '12'], ['100', '75']],
    ref: (a) => {
      let [x, y] = a.map(Number);
      while (y) [x, y] = [y, x % y];
      return `${x}\n`;
    },
    solution: fn('unsigned int\tgcd(unsigned int a, unsigned int b)', `\tunsigned int\tr;

\twhile (b != 0)
\t{
\t\tr = a % b;
\t\ta = b;
\t\tb = r;
\t}
\treturn (a);
`),
  },

  prime: {
    rate: [2, 'math'],
    title: { pt: 'É primo?', en: 'Is it prime?' },
    body: {
      pt: h`<p>Um número primo só se divide por 1 e por ele próprio. Experimentas os divisores a partir de 2; basta ir até <code>d * d &lt;= n</code>, porque um divisor maior que a raiz teria um par mais pequeno, já testado.</p>
<pre>if (n &lt; 2)
	return (0);
d = 2;
while (d * d &lt;= n)
{
	if (n % d == 0)
		return (0);
	d++;
}
return (1);</pre>
<p>0 e 1 não são primos; 2 é o único primo par.</p>`,
      en: h`<p>A prime number only divides by 1 and itself. Try divisors from 2; going up to <code>d * d &lt;= n</code> is enough, because a divisor bigger than the square root would have a smaller partner, already tested.</p>
<pre>if (n &lt; 2)
	return (0);
d = 2;
while (d * d &lt;= n)
{
	if (n % d == 0)
		return (0);
	d++;
}
return (1);</pre>
<p>0 and 1 aren't prime; 2 is the only even prime.</p>`,
    },
    task: {
      pt: h`Escreve <code>is_prime</code>: devolve 1 se <code>n</code> for primo, e 0 se não for.`,
      en: h`Write <code>is_prime</code>: return 1 if <code>n</code> is prime, and 0 if not.`,
    },
    kind: 'function',
    starter: fn('int\tis_prime(int n)', '\t\n\treturn (0);\n'),
    testMain: eachInt('int\tis_prime(int n)', 'is_prime(atoi(argv[i]))'),
    tests: [['0', '1', '2', '3', '4'], ['17', '21', '97', '100'], ['7919', '7917']],
    ref: (a) => a.map((x) => {
      const n = Number(x);
      if (n < 2) return '0\n';
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return '0\n';
      return '1\n';
    }).join(''),
    solution: fn('int\tis_prime(int n)', `\tint\td;

\tif (n < 2)
\t\treturn (0);
\td = 2;
\twhile (d * d <= n)
\t{
\t\tif (n % d == 0)
\t\t\treturn (0);
\t\td++;
\t}
\treturn (1);
`),
  },

  factor: {
    rate: [3, 'math'],
    title: { pt: 'Decompor em fatores primos', en: 'Breaking into prime factors' },
    body: {
      pt: h`<p>Para decompor <code>n</code>, divides pelo divisor mais pequeno <b>enquanto</b> der, e só depois passas ao seguinte. Assim os divisores que encontras são sempre primos:</p>
<pre>d = 2;
while (n &gt; 1)
{
	if (n % d == 0)
	{
		/* d é um fator */
		n = n / d;
	}
	else
		d++;
}</pre>
<p>60 → 2, 2, 3, 5. É o <code>fprime</code>, com um <code>*</code> entre os fatores.</p>`,
      en: h`<p>To break <code>n</code> down, divide by the smallest divisor <b>while</b> you can, and only then move to the next one. That way the divisors you find are always prime:</p>
<pre>d = 2;
while (n &gt; 1)
{
	if (n % d == 0)
	{
		/* d is a factor */
		n = n / d;
	}
	else
		d++;
}</pre>
<p>60 → 2, 2, 3, 5. That's <code>fprime</code>, with a <code>*</code> between the factors.</p>`,
    },
    task: {
      pt: h`Escreve <code>smallest_factor</code>: devolve o menor divisor de <code>n</code> maior que 1 (<code>n</code> é pelo menos 2).`,
      en: h`Write <code>smallest_factor</code>: return the smallest divisor of <code>n</code> greater than 1 (<code>n</code> is at least 2).`,
    },
    kind: 'function',
    starter: fn('int\tsmallest_factor(int n)', '\t\n\treturn (n);\n'),
    testMain: eachInt('int\tsmallest_factor(int n)', 'smallest_factor(atoi(argv[i]))'),
    tests: [['2', '9', '35', '97', '1000'], ['49', '221']],
    ref: (a) => a.map((x) => {
      const n = Number(x);
      let d = 2;
      while (n % d) d++;
      return `${d}\n`;
    }).join(''),
    solution: fn('int\tsmallest_factor(int n)', `\tint\td;

\td = 2;
\twhile (n % d != 0)
\t\td++;
\treturn (d);
`),
  },

  hex: {
    rate: [3, 'math'],
    title: { pt: 'Escrever noutra base', en: 'Writing in another base' },
    body: {
      pt: h`<p>É o <code>put_nbr</code> com outro número no lugar do 10. Em base 16, os algarismos vêm de uma string:</p>
<pre>void	put_hex(unsigned int n)
{
	if (n &gt;= 16)
		put_hex(n / 16);
	write(1, &amp;"0123456789abcdef"[n % 16], 1);
}</pre>
<p><code>"0123456789abcdef"[11]</code> é <code>'b'</code>. Troca 16 e a string e tens qualquer base.</p>`,
      en: h`<p>It's <code>put_nbr</code> with another number instead of 10. In base 16, the digits come from a string:</p>
<pre>void	put_hex(unsigned int n)
{
	if (n &gt;= 16)
		put_hex(n / 16);
	write(1, &amp;"0123456789abcdef"[n % 16], 1);
}</pre>
<p><code>"0123456789abcdef"[11]</code> is <code>'b'</code>. Change 16 and the string and you have any base.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_base8</code>, que escreve <code>n</code> em base 8 (octal): 8 → <code>10</code>, 64 → <code>100</code>.`,
      en: h`Write <code>put_base8</code>, which writes <code>n</code> in base 8 (octal): 8 → <code>10</code>, 64 → <code>100</code>.`,
    },
    kind: 'function',
    starter: fn('void\tput_base8(unsigned int n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_base8(unsigned int n);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_base8(atoi(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0'], ['7'], ['8'], ['64'], ['511'], ['2147483647']],
    ref: (a) => `${Number(a[0]).toString(8)}\n`,
    solution: fn('void\tput_base8(unsigned int n)', `\tif (n >= 8)
\t\tput_base8(n / 8);
\twrite(1, &"01234567"[n % 8], 1);
`),
  },

  basedigit: {
    rate: [3, 'both'],
    title: { pt: 'O valor de um algarismo noutra base', en: 'The value of a digit in another base' },
    body: {
      pt: h`<p>Para ler números noutra base (<code>ft_atoi_base</code>), cada carácter vale:</p>
<pre>if (c &gt;= '0' &amp;&amp; c &lt;= '9')
	v = c - '0';
else if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
	v = c - 'a' + 10;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
	v = c - 'A' + 10;</pre>
<p>Um algarismo só é válido se <code>v &lt; base</code>: em base 2 o <code>'5'</code> já não serve. Depois juntas como no «de texto para número», com <code>n * base + v</code>.</p>`,
      en: h`<p>To read numbers in another base (<code>ft_atoi_base</code>), each character is worth:</p>
<pre>if (c &gt;= '0' &amp;&amp; c &lt;= '9')
	v = c - '0';
else if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
	v = c - 'a' + 10;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
	v = c - 'A' + 10;</pre>
<p>A digit is only valid if <code>v &lt; base</code>: in base 2, <code>'5'</code> doesn't count. Then you add them up as in "from text to number", with <code>n * base + v</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>digit_value</code>: o valor de <code>c</code> (0–9, a–f, A–F) na base dada, ou -1 se não for um algarismo válido nessa base.`,
      en: h`Write <code>digit_value</code>: the value of <code>c</code> (0–9, a–f, A–F) in the given base, or -1 if it isn't a valid digit in that base.`,
    },
    kind: 'function',
    starter: fn('int\tdigit_value(char c, int base)', '\t\n\treturn (-1);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tdigit_value(char c, int base);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(digit_value(argv[1][i++], atoi(argv[2])));
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['09afAF', '16'], ['0129', '10'], ['012', '2'], ['xg-', '16'], ['7aF', '8']],
    ref: (a) => `${[...a[0]].map((c) => {
      const v = /[0-9]/.test(c) ? +c : /[a-f]/.test(c) ? c.charCodeAt(0) - 87 : /[A-F]/.test(c) ? c.charCodeAt(0) - 55 : -1;
      return v >= 0 && v < Number(a[1]) ? v : -1;
    }).join(' ')}\n`,
    solution: fn('int\tdigit_value(char c, int base)', `\tint\tv;

\tif (c >= '0' && c <= '9')
\t\tv = c - '0';
\telse if (c >= 'a' && c <= 'f')
\t\tv = c - 'a' + 10;
\telse if (c >= 'A' && c <= 'F')
\t\tv = c - 'A' + 10;
\telse
\t\treturn (-1);
\tif (v >= base)
\t\treturn (-1);
\treturn (v);
`),
  },

  // ---------------------------------------------------------------- memory and arrays
  intarray: {
    rate: [2, 'logic'],
    title: { pt: 'Um array de int com malloc', en: 'An int array with malloc' },
    body: {
      pt: h`<p>Para <code>n</code> inteiros, o <code>malloc</code> recebe bytes: <code>n</code> vezes o tamanho de um <code>int</code>.</p>
<pre>tab = malloc(sizeof(int) * n);
if (!tab)
	return (NULL);
i = 0;
while (i &lt; n)
{
	tab[i] = ...;
	i++;
}</pre>
<p>Aqui não há <code>'\0'</code> no fim: quem recebe o array tem de saber o tamanho. No <code>ft_range</code> o tamanho é <code>fim - início + 1</code> (em valor absoluto).</p>`,
      en: h`<p>For <code>n</code> integers, <code>malloc</code> takes bytes: <code>n</code> times the size of an <code>int</code>.</p>
<pre>tab = malloc(sizeof(int) * n);
if (!tab)
	return (NULL);
i = 0;
while (i &lt; n)
{
	tab[i] = ...;
	i++;
}</pre>
<p>There's no <code>'\0'</code> at the end here: whoever gets the array must know its size. In <code>ft_range</code> the size is <code>end - start + 1</code> (as an absolute value).</p>`,
    },
    task: {
      pt: h`Escreve <code>squares</code>: devolve um array novo com os quadrados de 1 a <code>n</code> (<code>n</code> ≥ 1): 3 → <code>1 4 9</code>.`,
      en: h`Write <code>squares</code>: return a new array with the squares from 1 to <code>n</code> (<code>n</code> ≥ 1): 3 → <code>1 4 9</code>.`,
    },
    kind: 'function',
    starter: lib('int\t*squares(int n)', '\t\n\treturn (NULL);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\t*squares(int n);
${NBR}int\tmain(int argc, char **argv)
{
\tint\t*tab;
\tint\tn;
\tint\ti;

\t(void)argc;
\tn = atoi(argv[1]);
\ttab = squares(n);
\tif (!tab)
\t\treturn (write(1, "NULL\\n", 5), 0);
\ti = 0;
\twhile (i < n)
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(tab[i++]);
\t}
\twrite(1, "\\n", 1);
\tfree(tab);
\treturn (0);
}
`,
    tests: [['1'], ['3'], ['10']],
    ref: (a) => `${Array.from({ length: Number(a[0]) }, (_, i) => (i + 1) * (i + 1)).join(' ')}\n`,
    solution: lib('int\t*squares(int n)', `\tint\t*tab;
\tint\ti;

\ttab = malloc(sizeof(int) * n);
\tif (!tab)
\t\treturn (NULL);
\ti = 0;
\twhile (i < n)
\t{
\t\ttab[i] = (i + 1) * (i + 1);
\t\ti++;
\t}
\treturn (tab);
`),
  },

  ndigits: {
    rate: [3, 'math'],
    title: { pt: 'Quantos caracteres tem um número', en: 'How many characters a number has' },
    body: {
      pt: h`<p>Para o <code>ft_itoa</code> precisas de saber o tamanho da string antes do <code>malloc</code>. Divides por 10 até chegar a 0, e contas mais um para o <code>-</code>:</p>
<pre>long	x;

x = n;
len = (x &lt;= 0);    /* 1 para o '0' ou para o '-' */
if (x &lt; 0)
	x = -x;
while (x &gt; 0)
{
	x = x / 10;
	len++;
}</pre>
<p>O <code>long</code> é por causa de <code>-2147483648</code>: o seu simétrico não cabe num <code>int</code>. Depois enches a string do fim para o início, com <code>n % 10</code>.</p>`,
      en: h`<p>For <code>ft_itoa</code> you need the string's size before the <code>malloc</code>. Divide by 10 until you reach 0, and count one more for the <code>-</code>:</p>
<pre>long	x;

x = n;
len = (x &lt;= 0);    /* 1 for the '0' or the '-' */
if (x &lt; 0)
	x = -x;
while (x &gt; 0)
{
	x = x / 10;
	len++;
}</pre>
<p>The <code>long</code> is because of <code>-2147483648</code>: its opposite doesn't fit in an <code>int</code>. Then you fill the string from the end to the start, with <code>n % 10</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>nbr_len</code>: devolve quantos caracteres tem <code>n</code> escrito em texto (com o <code>-</code>): <code>-42</code> → 3, <code>0</code> → 1.`,
      en: h`Write <code>nbr_len</code>: return how many characters <code>n</code> has when written as text (with the <code>-</code>): <code>-42</code> → 3, <code>0</code> → 1.`,
    },
    kind: 'function',
    starter: fn('int\tnbr_len(int n)', '\t\n\treturn (0);\n'),
    testMain: eachInt('int\tnbr_len(int n)', 'nbr_len(atoi(argv[i]))'),
    tests: [['0', '7', '-7', '42'], ['-2147483648', '2147483647'], ['100', '-1000']],
    ref: (a) => a.map((x) => `${String(Number(x)).length}\n`).join(''),
    solution: fn('int\tnbr_len(int n)', `\tlong\tx;
\tint\t\tlen;

\tx = n;
\tlen = (x <= 0);
\tif (x < 0)
\t\tx = -x;
\twhile (x > 0)
\t{
\t\tx = x / 10;
\t\tlen++;
\t}
\treturn (len);
`),
  },

  ndup: {
    rate: [2, 'logic'],
    title: { pt: 'Copiar um pedaço de uma string', en: 'Copying a piece of a string' },
    body: {
      pt: h`<p>No <code>ft_split</code>, cada palavra vira uma string nova. Sabes onde começa e quantas letras tem: reservas <code>len + 1</code> e copias.</p>
<pre>word = malloc(len + 1);
i = 0;
while (i &lt; len)
{
	word[i] = s[i];
	i++;
}
word[len] = '\0';</pre>
<p>Para começar a meio de uma string passa <code>&amp;s[start]</code> (ou <code>s + start</code>).</p>`,
      en: h`<p>In <code>ft_split</code>, each word becomes a new string. You know where it starts and how many letters it has: allocate <code>len + 1</code> and copy.</p>
<pre>word = malloc(len + 1);
i = 0;
while (i &lt; len)
{
	word[i] = s[i];
	i++;
}
word[len] = '\0';</pre>
<p>To start in the middle of a string pass <code>&amp;s[start]</code> (or <code>s + start</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>ndup</code>: devolve uma string nova com os primeiros <code>n</code> caracteres de <code>s</code> (<code>n</code> nunca é maior que o tamanho de <code>s</code>).`,
      en: h`Write <code>ndup</code>: return a new string with the first <code>n</code> characters of <code>s</code> (<code>n</code> is never larger than the length of <code>s</code>).`,
    },
    kind: 'function',
    starter: lib('char\t*ndup(char *s, int n)', '\t\n\treturn (NULL);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\t*ndup(char *s, int n);
int\tmain(int argc, char **argv)
{
\tchar\t*d;
\tint\t\ti;

\t(void)argc;
\td = ndup(argv[1], atoi(argv[2]));
\tif (!d)
\t\treturn (write(1, "NULL\\n", 5), 0);
\ti = 0;
\twrite(1, "[", 1);
\twhile (d[i])
\t\twrite(1, &d[i++], 1);
\twrite(1, "]\\n", 2);
\tfree(d);
\treturn (0);
}
`,
    tests: [['hello', '3'], ['abc', '0'], ['abc', '3'], ['hello world', '7']],
    ref: (a) => `[${a[0].slice(0, Number(a[1]))}]\n`,
    solution: lib('char\t*ndup(char *s, int n)', `\tchar\t*d;
\tint\t\ti;

\td = malloc(n + 1);
\tif (!d)
\t\treturn (NULL);
\ti = 0;
\twhile (i < n)
\t{
\t\td[i] = s[i];
\t\ti++;
\t}
\td[n] = '\\0';
\treturn (d);
`),
  },

  tab: {
    rate: [3, 'logic'],
    title: { pt: 'Um array de strings (char **)', en: 'An array of strings (char **)' },
    body: {
      pt: h`<p>Um <code>char **</code> é um array de ponteiros, cada um para uma string. São dois níveis de <code>malloc</code>: um para o array (com um lugar a mais para o <code>NULL</code> que marca o fim) e um para cada string.</p>
<pre>tab = malloc(sizeof(char *) * (count + 1));
i = 0;
while (i &lt; count)
{
	tab[i] = malloc(...);   /* cada string */
	i++;
}
tab[count] = NULL;           /* o fim do array */</pre>
<p>É a forma do <code>ft_split</code>: contas as palavras, reservas o array e copias cada palavra.</p>`,
      en: h`<p>A <code>char **</code> is an array of pointers, each one to a string. There are two levels of <code>malloc</code>: one for the array (with one extra slot for the <code>NULL</code> that marks the end) and one for each string.</p>
<pre>tab = malloc(sizeof(char *) * (count + 1));
i = 0;
while (i &lt; count)
{
	tab[i] = malloc(...);   /* each string */
	i++;
}
tab[count] = NULL;           /* the end of the array */</pre>
<p>That's the shape of <code>ft_split</code>: count the words, allocate the array and copy each word.</p>`,
    },
    task: {
      pt: h`Escreve <code>split_chars</code>: devolve um array terminado em <code>NULL</code> com uma string de 1 carácter por cada carácter de <code>s</code>: <code>"ab"</code> → <code>{"a", "b", NULL}</code>.`,
      en: h`Write <code>split_chars</code>: return a <code>NULL</code>-terminated array with a 1-character string for each character of <code>s</code>: <code>"ab"</code> → <code>{"a", "b", NULL}</code>.`,
    },
    kind: 'function',
    starter: lib('char\t**split_chars(char *s)', '\t\n\treturn (NULL);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\t**split_chars(char *s);
int\tmain(int argc, char **argv)
{
\tchar\t**tab;
\tint\t\ti;
\tint\t\tj;

\t(void)argc;
\ttab = split_chars(argv[1]);
\tif (!tab)
\t\treturn (write(1, "NULL\\n", 5), 0);
\ti = 0;
\twhile (tab[i])
\t{
\t\tj = 0;
\t\twrite(1, "[", 1);
\t\twhile (tab[i][j])
\t\t\twrite(1, &tab[i][j++], 1);
\t\twrite(1, "]", 1);
\t\tfree(tab[i++]);
\t}
\twrite(1, "\\n", 1);
\tfree(tab);
\treturn (0);
}
`,
    tests: [['ab'], ['hello'], [''], ['4 2']],
    ref: (a) => `${[...a[0]].map((c) => `[${c}]`).join('')}\n`,
    solution: lib('char\t**split_chars(char *s)', `\tchar\t**tab;
\tint\t\tlen;
\tint\t\ti;

\tlen = 0;
\twhile (s[len])
\t\tlen++;
\ttab = malloc(sizeof(char *) * (len + 1));
\tif (!tab)
\t\treturn (NULL);
\ti = 0;
\twhile (i < len)
\t{
\t\ttab[i] = malloc(2);
\t\ttab[i][0] = s[i];
\t\ttab[i][1] = '\\0';
\t\ti++;
\t}
\ttab[len] = NULL;
\treturn (tab);
`),
  },

  sort: {
    rate: [3, 'logic'],
    title: { pt: 'Ordenar (bubble sort)', en: 'Sorting (bubble sort)' },
    body: {
      pt: h`<p>O bubble sort compara vizinhos e troca-os se estiverem fora de ordem. Quando uma passagem inteira não troca nada, está ordenado. A forma mais simples de escrever: volta ao início depois de cada troca.</p>
<pre>i = 0;
while (i &lt; size - 1)
{
	if (tab[i] &gt; tab[i + 1])
	{
		tmp = tab[i];
		tab[i] = tab[i + 1];
		tab[i + 1] = tmp;
		i = 0;          /* recomeça */
	}
	else
		i++;
}</pre>
<p>Serve para <code>sort_int_tab</code> e, trocando os <code>data</code> em vez de posições, para <code>sort_list</code>.</p>`,
      en: h`<p>Bubble sort compares neighbours and swaps them if they're out of order. When a whole pass swaps nothing, it's sorted. The simplest way to write it: go back to the start after each swap.</p>
<pre>i = 0;
while (i &lt; size - 1)
{
	if (tab[i] &gt; tab[i + 1])
	{
		tmp = tab[i];
		tab[i] = tab[i + 1];
		tab[i + 1] = tmp;
		i = 0;          /* start over */
	}
	else
		i++;
}</pre>
<p>It works for <code>sort_int_tab</code> and, swapping the <code>data</code> instead of positions, for <code>sort_list</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>sort_chars</code>, que ordena os caracteres de <code>s</code> por ordem crescente (de código ASCII): <code>"dcba"</code> → <code>abcd</code>.`,
      en: h`Write <code>sort_chars</code>, which sorts the characters of <code>s</code> in increasing (ASCII) order: <code>"dcba"</code> → <code>abcd</code>.`,
    },
    kind: 'function',
    starter: fn('void\tsort_chars(char *s)'),
    testMain: `#include <unistd.h>
void\tsort_chars(char *s);
int\tmain(int argc, char **argv)
{
\tint\ti;

\t(void)argc;
\tsort_chars(argv[1]);
\ti = 0;
\twhile (argv[1][i])
\t\twrite(1, &argv[1][i++], 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['dcba'], ['hello'], [''], ['a'], ['zyx12 B']],
    ref: (a) => `${[...a[0]].sort().join('')}\n`,
    solution: fn('void\tsort_chars(char *s)', `\tint\t\ti;
\tchar\ttmp;

\ti = 0;
\twhile (s[i] && s[i + 1])
\t{
\t\tif (s[i] > s[i + 1])
\t\t{
\t\t\ttmp = s[i];
\t\t\ts[i] = s[i + 1];
\t\t\ts[i + 1] = tmp;
\t\t\ti = 0;
\t\t}
\t\telse
\t\t\ti++;
\t}
`),
  },

  // ---------------------------------------------------------------- bits
  flags: {
    rate: [3, 'both'],
    title: { pt: 'Bits como interruptores', en: 'Bits as switches' },
    body: {
      pt: h`<p>Um <code>int</code> tem 32 bits: dá para guardar 26 sim/não (um por letra) num só número. A letra <code>c</code> fica no bit <code>c - 'a'</code>:</p>
<pre>flags = flags | (1 &lt;&lt; (c - 'a'));   /* liga */
if (flags &amp; (1 &lt;&lt; (c - 'a')))       /* está ligado? */</pre>
<p>É o <code>options</code>: cada <code>-abc</code> liga bits, e no fim escreves os 32 bits do mais alto para o mais baixo.</p>`,
      en: h`<p>An <code>int</code> has 32 bits: enough to keep 26 yes/no values (one per letter) in one number. The letter <code>c</code> goes in bit <code>c - 'a'</code>:</p>
<pre>flags = flags | (1 &lt;&lt; (c - 'a'));   /* switch on */
if (flags &amp; (1 &lt;&lt; (c - 'a')))       /* is it on? */</pre>
<p>That's <code>options</code>: each <code>-abc</code> switches bits on, and at the end you write the 32 bits from highest to lowest.</p>`,
    },
    task: {
      pt: h`Escreve <code>add_flag</code>: se <code>c</code> for uma minúscula, devolve <code>flags</code> com o bit dessa letra ligado; senão devolve <code>flags</code> igual.`,
      en: h`Write <code>add_flag</code>: if <code>c</code> is a lower case letter, return <code>flags</code> with that letter's bit switched on; otherwise return <code>flags</code> unchanged.`,
    },
    kind: 'function',
    starter: fn('int\tadd_flag(int flags, char c)', '\t\n\treturn (flags);\n'),
    testMain: `#include <unistd.h>
int\tadd_flag(int flags, char c);
${NBR}int\tmain(int argc, char **argv)
{
\tint\tflags;
\tint\ti;

\t(void)argc;
\tflags = 0;
\ti = 0;
\twhile (argv[1][i])
\t\tflags = add_flag(flags, argv[1][i++]);
\tput_nbr_t(flags);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['a'], ['abc'], ['zz'], ['hello'], ['a1-B']],
    ref: (a) => `${[...a[0]].reduce((f, c) => (/[a-z]/.test(c) ? f | (1 << (c.charCodeAt(0) - 97)) : f), 0)}\n`,
    solution: fn('int\tadd_flag(int flags, char c)', `\tif (c >= 'a' && c <= 'z')
\t\treturn (flags | (1 << (c - 'a')));
\treturn (flags);
`),
  },

  // ---------------------------------------------------------------- lists, pointers, recursion
  list: {
    rate: [2, 'logic'],
    title: { pt: 'Percorrer uma lista ligada', en: 'Walking a linked list' },
    body: {
      pt: h`<p>Uma lista ligada é uma cadeia de nós: cada um tem os dados e um ponteiro para o seguinte. O último aponta para <code>NULL</code>.</p>
<pre>while (begin)
{
	/* aqui usas begin-&gt;data */
	begin = begin-&gt;next;
}</pre>
<p>É como percorrer uma string, mas em vez de <code>i++</code> avanças com <code>-&gt;next</code>, e em vez do <code>'\0'</code> paras no <code>NULL</code>.</p>`,
      en: h`<p>A linked list is a chain of nodes: each one has the data and a pointer to the next one. The last one points to <code>NULL</code>.</p>
<pre>while (begin)
{
	/* use begin-&gt;data here */
	begin = begin-&gt;next;
}</pre>
<p>It's like walking a string, but instead of <code>i++</code> you move with <code>-&gt;next</code>, and instead of <code>'\0'</code> you stop at <code>NULL</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>sum_list</code>: devolve a soma dos <code>data</code> de todos os nós (0 numa lista vazia).`,
      en: h`Write <code>sum_list</code>: return the sum of the <code>data</code> of every node (0 for an empty list).`,
    },
    kind: 'function',
    starter: `#include <stddef.h>\n\n${NODE}\nint\tsum_list(t_node *begin)\n{\n\t\n\treturn (0);\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${LIST_MAIN}int\tsum_list(t_node *begin);
${NBR}int\tmain(int argc, char **argv)
{
\tput_nbr_t(sum_list(build(argc, argv)));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '2', '3'], [], ['-5', '10'], ['42']],
    ref: (a) => `${a.reduce((s, x) => s + Number(x), 0)}\n`,
    solution: `#include <stddef.h>

${NODE}
int\tsum_list(t_node *begin)
{
\tint\tsum;

\tsum = 0;
\twhile (begin)
\t{
\t\tsum += begin->data;
\t\tbegin = begin->next;
\t}
\treturn (sum);
}
`,
  },

  fnptr: {
    rate: [3, 'logic'],
    title: { pt: 'Ponteiros para funções', en: 'Pointers to functions' },
    body: {
      pt: h`<p>Uma função também tem um endereço, e pode ser passada a outra função. O parâmetro escreve-se com o tipo de retorno, o nome entre parênteses com <code>*</code>, e os parâmetros:</p>
<pre>void	apply(int *tab, int size, int (*f)(int))
{
	...
	tab[i] = f(tab[i]);   /* chama a função recebida */
}
...
apply(tab, 3, &amp;twice);   /* ou só twice */</pre>
<p>É o que fazem <code>ft_list_foreach</code>, <code>ft_list_remove_if</code> e <code>sort_list</code>: quem chama decide o que fazer a cada elemento.</p>`,
      en: h`<p>A function has an address too, and can be passed to another function. The parameter is written with the return type, the name in parentheses with <code>*</code>, and the parameters:</p>
<pre>void	apply(int *tab, int size, int (*f)(int))
{
	...
	tab[i] = f(tab[i]);   /* calls the function it got */
}
...
apply(tab, 3, &amp;twice);   /* or just twice */</pre>
<p>That's what <code>ft_list_foreach</code>, <code>ft_list_remove_if</code> and <code>sort_list</code> do: the caller decides what to do to each element.</p>`,
    },
    task: {
      pt: h`Escreve <code>apply</code>: troca cada elemento de <code>tab</code> por <code>f(elemento)</code>. O teste chama-a com duas funções diferentes.`,
      en: h`Write <code>apply</code>: replace each element of <code>tab</code> with <code>f(element)</code>. The test calls it with two different functions.`,
    },
    kind: 'function',
    starter: fn('void\tapply(int *tab, int size, int (*f)(int))'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tapply(int *tab, int size, int (*f)(int));
${NBR}static int\ttwice(int x)
{
\treturn (x * 2);
}

static int\tminus_one(int x)
{
\treturn (x - 1);
}

static void\tprint(int *tab, int n)
{
\tint\ti;

\ti = 0;
\twhile (i < n)
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(tab[i++]);
\t}
\twrite(1, "\\n", 1);
}

int\tmain(int argc, char **argv)
{
\tint\ttab[64];
\tint\ti;

\ti = 0;
\twhile (i < argc - 1)
\t{
\t\ttab[i] = atoi(argv[i + 1]);
\t\ti++;
\t}
\tapply(tab, argc - 1, &twice);
\tprint(tab, argc - 1);
\tapply(tab, argc - 1, &minus_one);
\tprint(tab, argc - 1);
\treturn (0);
}
`,
    tests: [['1', '2', '3'], ['0'], ['-4', '10']],
    ref: (a) => `${a.map((x) => x * 2).join(' ')}\n${a.map((x) => x * 2 - 1).join(' ')}\n`,
    solution: fn('void\tapply(int *tab, int size, int (*f)(int))', `\tint\ti;

\ti = 0;
\twhile (i < size)
\t{
\t\ttab[i] = f(tab[i]);
\t\ti++;
\t}
`),
  },

  ptrptr: {
    rate: [4, 'logic'],
    title: { pt: 'Mudar o início de uma lista (t_list **)', en: 'Changing the start of a list (t_list **)' },
    body: {
      pt: h`<p>Para uma função poder mudar <b>qual</b> é o primeiro nó, recebe o endereço do ponteiro de quem a chamou: <code>t_node **begin</code>. É o mesmo truque do <code>add_one(int *n)</code>, um nível acima.</p>
<pre>tmp = *begin;          /* o primeiro nó */
*begin = tmp-&gt;next;     /* o segundo passa a primeiro */
free(tmp);</pre>
<p>No <code>ft_list_remove_if</code>, quando o nó a apagar é o primeiro, é assim que se faz; para os do meio, ligas o anterior ao seguinte.</p>`,
      en: h`<p>For a function to change <b>which</b> node is the first one, it takes the address of the caller's pointer: <code>t_node **begin</code>. It's the same trick as <code>add_one(int *n)</code>, one level up.</p>
<pre>tmp = *begin;          /* the first node */
*begin = tmp-&gt;next;     /* the second becomes first */
free(tmp);</pre>
<p>In <code>ft_list_remove_if</code>, when the node to remove is the first one, this is how; for the ones in the middle, you link the previous one to the next.</p>`,
    },
    task: {
      pt: h`Escreve <code>drop_head</code>: tira e liberta o primeiro nó da lista (se houver). O teste chama-a duas vezes e escreve o que sobra.`,
      en: h`Write <code>drop_head</code>: remove and free the first node of the list (if there is one). The test calls it twice and prints what's left.`,
    },
    kind: 'function',
    starter: `#include <stdlib.h>\n\n${NODE}\nvoid\tdrop_head(t_node **begin)\n{\n\t\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${LIST_MAIN}void\tdrop_head(t_node **begin);
${NBR}int\tmain(int argc, char **argv)
{
\tt_node\t*head;

\thead = build(argc, argv);
\tdrop_head(&head);
\tdrop_head(&head);
\twhile (head)
\t{
\t\tput_nbr_t(head->data);
\t\thead = head->next;
\t\tif (head)
\t\t\twrite(1, " ", 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '2', '3'], ['5'], [], ['4', '5', '6', '7']],
    ref: (a) => `${a.slice(2).join(' ')}\n`,
    solution: `#include <stdlib.h>

${NODE}
void\tdrop_head(t_node **begin)
{
\tt_node\t*tmp;

\tif (!*begin)
\t\treturn ;
\ttmp = *begin;
\t*begin = tmp->next;
\tfree(tmp);
}
`,
  },

  recur: {
    rate: [4, 'logic'],
    title: { pt: 'Recursão que se espalha', en: 'Recursion that spreads' },
    body: {
      pt: h`<p>Para pintar uma zona (<code>flood_fill</code>), uma função pinta uma casa e chama-se a si própria para as vizinhas. O segredo é o caso de paragem, logo no início: fora dos limites, ou a casa não é da cor a pintar.</p>
<pre>void	fill(char *row, int x, char old)
{
	if (x &lt; 0 || !row[x] || row[x] != old)
		return ;            /* pára aqui */
	row[x] = 'F';
	fill(row, x - 1, old);  /* esquerda */
	fill(row, x + 1, old);  /* direita */
}</pre>
<p>Como a casa pintada já não é <code>old</code>, ninguém volta a ela. Numa grelha 2D são 4 chamadas: cima, baixo, esquerda e direita.</p>`,
      en: h`<p>To paint an area (<code>flood_fill</code>), a function paints one cell and calls itself for the neighbours. The secret is the stopping case, right at the start: out of bounds, or the cell isn't the colour being painted.</p>
<pre>void	fill(char *row, int x, char old)
{
	if (x &lt; 0 || !row[x] || row[x] != old)
		return ;            /* stop here */
	row[x] = 'F';
	fill(row, x - 1, old);  /* left */
	fill(row, x + 1, old);  /* right */
}</pre>
<p>Since a painted cell isn't <code>old</code> any more, nobody comes back to it. In a 2D grid it's 4 calls: up, down, left and right.</p>`,
    },
    task: {
      pt: h`Escreve <code>fill</code> (a versão de uma linha): troca por <code>'F'</code> a casa <code>x</code> e todas as vizinhas seguidas com o mesmo carácter.`,
      en: h`Write <code>fill</code> (the one-row version): replace with <code>'F'</code> cell <code>x</code> and every neighbour in a row with the same character.`,
    },
    kind: 'function',
    starter: fn('void\tfill(char *row, int x, char old)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tfill(char *row, int x, char old);
int\tmain(int argc, char **argv)
{
\tint\tx;
\tint\ti;

\t(void)argc;
\tx = atoi(argv[2]);
\tfill(argv[1], x, argv[1][x]);
\ti = 0;
\twhile (argv[1][i])
\t\twrite(1, &argv[1][i++], 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['aaabaa', '1'], ['aaabaa', '4'], ['xyz', '1'], ['0000', '0'], ['ab ba', '2']],
    ref: (a) => {
      const s = [...a[0]];
      const x = Number(a[1]);
      const old = s[x];
      let l = x;
      let r = x;
      while (l > 0 && s[l - 1] === old) l--;
      while (r < s.length - 1 && s[r + 1] === old) r++;
      for (let i = l; i <= r; i++) s[i] = 'F';
      return `${s.join('')}\n`;
    },
    solution: fn('void\tfill(char *row, int x, char old)', `\tif (x < 0 || !row[x] || row[x] != old)
\t\treturn ;
\trow[x] = 'F';
\tfill(row, x - 1, old);
\tfill(row, x + 1, old);
`),
  },

  // ---------------------------------------------------------------- checkpoints
  cp3a: {
    checkpoint: true,
    uses: ['argv', 'digits', 'prime', 'putnbr'],
    rate: [3, 'math'],
    title: { pt: 'Teste: contar primos', en: 'Test: counting primes' },
    body: {
      pt: h`<p>Junta a leitura de números, o «é primo?» e o <code>put_nbr</code>. Só tens <code>write</code>: o número de cada argumento lês tu, algarismo a algarismo.</p>`,
      en: h`<p>It joins reading numbers, "is it prime?" and <code>put_nbr</code>. You only have <code>write</code>: you read each argument's number yourself, digit by digit.</p>`,
    },
    task: {
      pt: h`Os argumentos são números positivos. Escreve <b>quantos</b> deles são primos, seguido de <code>\n</code> (sem argumentos, <code>0</code>).`,
      en: h`The arguments are positive numbers. Write <b>how many</b> of them are prime, followed by <code>\n</code> (with no arguments, <code>0</code>).`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['2', '3', '4', '5'], ['1'], [], ['97', '100', '7919', '15', '0']],
    ref: (a) => `${a.filter((x) => {
      const n = Number(x);
      if (n < 2) return false;
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
      return true;
    }).length}\n`,
    solution: `#include <unistd.h>

int\tread_nbr(char *s)
{
\tint\tn;

\tn = 0;
\twhile (*s >= '0' && *s <= '9')
\t\tn = n * 10 + (*s++ - '0');
\treturn (n);
}

int\tis_prime(int n)
{
\tint\td;

\tif (n < 2)
\t\treturn (0);
\td = 2;
\twhile (d * d <= n)
\t{
\t\tif (n % d == 0)
\t\t\treturn (0);
\t\td++;
\t}
\treturn (1);
}

void\tput_nbr(int n)
{
\tchar\tc;

\tif (n >= 10)
\t\tput_nbr(n / 10);
\tc = n % 10 + '0';
\twrite(1, &c, 1);
}

int\tmain(int argc, char **argv)
{
\tint\ti;
\tint\tcount;

\tcount = 0;
\ti = 1;
\twhile (i < argc)
\t\tif (is_prime(read_nbr(argv[i++])))
\t\t\tcount++;
\tput_nbr(count);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp3b: {
    checkpoint: true,
    uses: ['words', 'sep', 'putnbr'],
    rate: [3, 'logic'],
    title: { pt: 'Teste: o tamanho de cada palavra', en: 'Test: the length of each word' },
    body: {
      pt: h`<p>Junta «onde começa uma palavra», «separador só entre elementos» e o <code>put_nbr</code>. Pensa em como saber que uma palavra acabou para escrever o número.</p>`,
      en: h`<p>It joins "where a word starts", "a separator only between items" and <code>put_nbr</code>. Think about how to know a word has ended so you can write the number.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, escreve o número de letras de cada palavra, separados por um só espaço: <code>"  hello  big world "</code> → <code>5 3 5</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, write the number of letters of each word, separated by a single space: <code>"  hello  big world "</code> → <code>5 3 5</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  hello  big world '], ['a'], ['   '], ['supercalifragilistic is\tlong'], [], ['a', 'b']],
    ref: (a) => `${a.length === 1 ? wordsOf(a[0]).map((w) => w.length).join(' ') : ''}\n`,
    solution: `#include <unistd.h>

void\tput_nbr(int n)
{
\tchar\tc;

\tif (n >= 10)
\t\tput_nbr(n / 10);
\tc = n % 10 + '0';
\twrite(1, &c, 1);
}

int\tis_blank(char c)
{
\treturn (c == ' ' || c == '\\t');
}

int\tmain(int argc, char **argv)
{
\tint\ti;
\tint\tlen;
\tint\tfirst;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\tfirst = 1;
\t\twhile (argv[1][i])
\t\t{
\t\t\tlen = 0;
\t\t\twhile (argv[1][i] && !is_blank(argv[1][i]))
\t\t\t{
\t\t\t\tlen++;
\t\t\t\ti++;
\t\t\t}
\t\t\tif (len > 0)
\t\t\t{
\t\t\t\tif (!first)
\t\t\t\t\twrite(1, " ", 1);
\t\t\t\tput_nbr(len);
\t\t\t\tfirst = 0;
\t\t\t}
\t\t\twhile (is_blank(argv[1][i]))
\t\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp4a: {
    checkpoint: true,
    uses: ['trim', 'wordstart', 'sep'],
    rate: [4, 'logic'],
    title: { pt: 'Teste: palavras ao contrário', en: 'Test: words in reverse' },
    body: {
      pt: h`<p>Um <code>rev_wstr</code> mais difícil: aqui pode haver vários espaços e tabs em qualquer sítio. Anda do fim para o início, salta os espaços, encontra o início de cada palavra e escreve-a.</p>`,
      en: h`<p>A harder <code>rev_wstr</code>: here there can be several spaces and tabs anywhere. Walk from the end to the start, skip the spaces, find the start of each word and write it.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, escreve as suas palavras <b>pela ordem inversa</b>, separadas por um só espaço: <code>"  hello   big world "</code> → <code>world big hello</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, write its words <b>in reverse order</b>, separated by a single space: <code>"  hello   big world "</code> → <code>world big hello</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  hello   big world '], ['one'], ['   '], ['a b\tc d'], [], ['x', 'y']],
    ref: (a) => `${a.length === 1 ? wordsOf(a[0]).reverse().join(' ') : ''}\n`,
    solution: `#include <unistd.h>

int\tis_blank(char c)
{
\treturn (c == ' ' || c == '\\t');
}

int\tmain(int argc, char **argv)
{
\tint\tend;
\tint\tstart;
\tint\tfirst;

\tif (argc == 2)
\t{
\t\tend = 0;
\t\twhile (argv[1][end])
\t\t\tend++;
\t\tfirst = 1;
\t\twhile (end > 0)
\t\t{
\t\t\twhile (end > 0 && is_blank(argv[1][end - 1]))
\t\t\t\tend--;
\t\t\tstart = end;
\t\t\twhile (start > 0 && !is_blank(argv[1][start - 1]))
\t\t\t\tstart--;
\t\t\tif (start < end)
\t\t\t{
\t\t\t\tif (!first)
\t\t\t\t\twrite(1, " ", 1);
\t\t\t\twrite(1, &argv[1][start], end - start);
\t\t\t\tfirst = 0;
\t\t\t}
\t\t\tend = start;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp4b: {
    checkpoint: true,
    final: true,
    uses: ['digits', 'sort', 'putnbr', 'sep'],
    rate: [4, 'both'],
    title: { pt: 'Teste final: ordenar números', en: 'Final test: sorting numbers' },
    body: {
      pt: h`<p>O último teste da trilha: ler números (com sinal), guardá-los, ordená-los e escrevê-los. Junta quase tudo.</p>
<p>Dicas: para ler o sinal, vê se o primeiro carácter é <code>-</code>; para escrever um negativo, escreve <code>-</code> e usa um <code>long</code> para o simétrico (por causa de <code>-2147483648</code>).</p>`,
      en: h`<p>The trail's last test: read numbers (with a sign), keep them, sort them and write them. It joins almost everything.</p>
<p>Hints: to read the sign, check whether the first character is <code>-</code>; to write a negative, write <code>-</code> and use a <code>long</code> for its opposite (because of <code>-2147483648</code>).</p>`,
    },
    task: {
      pt: h`Os argumentos são inteiros (podem ser negativos, até 64). Escreve-os por <b>ordem crescente</b>, separados por um só espaço, seguidos de <code>\n</code>: <code>3 -1 2</code> → <code>-1 2 3</code>.`,
      en: h`The arguments are integers (they may be negative, up to 64 of them). Write them in <b>increasing order</b>, separated by a single space, followed by <code>\n</code>: <code>3 -1 2</code> → <code>-1 2 3</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['3', '-1', '2'], ['5'], [], ['10', '-20', '0', '7', '-2147483648', '2147483647'], ['1', '1', '0']],
    ref: (a) => `${a.map(Number).sort((x, y) => x - y).join(' ')}\n`,
    solution: `#include <unistd.h>

int\tread_nbr(char *s)
{
\tlong\tn;
\tint\t\tsign;

\tsign = 1;
\tif (*s == '-')
\t{
\t\tsign = -1;
\t\ts++;
\t}
\tn = 0;
\twhile (*s >= '0' && *s <= '9')
\t\tn = n * 10 + (*s++ - '0');
\treturn ((int)(n * sign));
}

void\tput_nbr(long n)
{
\tchar\tc;

\tif (n < 0)
\t{
\t\twrite(1, "-", 1);
\t\tn = -n;
\t}
\tif (n >= 10)
\t\tput_nbr(n / 10);
\tc = n % 10 + '0';
\twrite(1, &c, 1);
}

int\tmain(int argc, char **argv)
{
\tint\ttab[64];
\tint\tn;
\tint\ti;
\tint\ttmp;

\tn = 0;
\twhile (n < argc - 1)
\t{
\t\ttab[n] = read_nbr(argv[n + 1]);
\t\tn++;
\t}
\ti = 0;
\twhile (i < n - 1)
\t{
\t\tif (tab[i] > tab[i + 1])
\t\t{
\t\t\ttmp = tab[i];
\t\t\ttab[i] = tab[i + 1];
\t\t\ttab[i + 1] = tmp;
\t\t\ti = 0;
\t\t}
\t\telse
\t\t\ti++;
\t}
\ti = 0;
\twhile (i < n)
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr(tab[i++]);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },
};
