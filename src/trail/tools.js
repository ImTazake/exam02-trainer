// Even more small tools for the trail: the pieces some exercises need that the other
// lessons only mention (printf, a full atoi, filling from the end, ranges, 2D grids,
// void *, removing from a list…). Same format as lessons.js.
import { h, NBR, PROGRAM, fn, NODE, LIST_MAIN } from './helpers.js';

const lib = (head, body) => `#include <stdlib.h>\n\n${head}\n{\n${body}}\n`;
const POINT = `typedef struct s_point
{
\tint\tx;
\tint\ty;
}\tt_point;
`;
// prints a list's data separated by spaces (for the list test mains)
const PRINT_LIST = `static void\tprint_list(t_node *n)
{
\twhile (n)
\t{
\t\tput_nbr_t(n->data);
\t\tn = n->next;
\t\tif (n)
\t\t\twrite(1, " ", 1);
\t}
\twrite(1, "\\n", 1);
}
`;
// the grid in the test mains: the rows are arguments
const regionRef = (rows, x, y) => {
  const g = rows.map((r) => [...r]);
  const old = g[y][x];
  let n = 0;
  const go = (i, j) => {
    if (j < 0 || i < 0 || j >= g.length || i >= g[0].length || g[j][i] !== old) return;
    g[j][i] = 'F';
    n++;
    go(i - 1, j); go(i + 1, j); go(i, j - 1); go(i, j + 1);
  };
  go(x, y);
  return `${n}\n${g.map((r) => `${r.join('')}\n`).join('')}`;
};

export const TOOLS = {
  writelen: {
    rate: [1, 'logic'],
    title: { pt: 'Escrever uma string de uma vez', en: 'Writing a string in one go' },
    body: {
      pt: h`<p>O terceiro argumento do <code>write</code> é quantos bytes escrever. Se souberes o comprimento, escreves a string inteira numa chamada:</p>
<pre>len = 0;
while (s[len])
	len++;
write(1, s, len);</pre>
<p>Com uma string fixa contas tu: <code>write(1, "hello\n", 6)</code>. O <code>\n</code> conta como 1. Se o número for maior que a string, o <code>write</code> escreve lixo que está a seguir na memória.</p>`,
      en: h`<p><code>write</code>'s third argument is how many bytes to write. If you know the length, you write the whole string in one call:</p>
<pre>len = 0;
while (s[len])
	len++;
write(1, s, len);</pre>
<p>With a fixed string you count yourself: <code>write(1, "hello\n", 6)</code>. The <code>\n</code> counts as 1. If the number is larger than the string, <code>write</code> prints whatever garbage comes next in memory.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_str</code>, que escreve a string <code>s</code> com uma só chamada a <code>write</code>.`,
      en: h`Write <code>put_str</code>, which writes the string <code>s</code> with a single call to <code>write</code>.`,
    },
    kind: 'function',
    starter: fn('void\tput_str(char *s)'),
    testMain: `#include <unistd.h>
void\tput_str(char *s);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_str(argv[1]);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello'], [''], ['42 Lisboa'], ['a\tb']],
    ref: (a) => `${a[0]}\n`,
    solution: fn('void\tput_str(char *s)', `\tint\tlen;

\tlen = 0;
\twhile (s[len])
\t\tlen++;
\twrite(1, s, len);
`),
  },

  lower: {
    rate: [1, 'math'],
    title: { pt: 'Para minúsculas', en: 'To lower case' },
    body: {
      pt: h`<p>É o caminho inverso das maiúsculas: somas 32.</p>
<pre>if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
	c = c + 32;</pre>
<p>Com as duas direções fazes o <code>ulstr</code> (trocar cada letra) e o <code>str_capitalizer</code> (tudo em minúsculas e depois a primeira letra de cada palavra em maiúscula).</p>`,
      en: h`<p>It's the other way from upper case: add 32.</p>
<pre>if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
	c = c + 32;</pre>
<p>With both directions you can do <code>ulstr</code> (swap every letter) and <code>str_capitalizer</code> (everything lower case, then the first letter of each word upper case).</p>`,
    },
    task: {
      pt: h`Escreve <code>to_lower</code>: devolve a minúscula de uma maiúscula; qualquer outro carácter fica igual.`,
      en: h`Write <code>to_lower</code>: return the lower case of an upper-case letter; any other character stays the same.`,
    },
    kind: 'function',
    starter: fn('char\tto_lower(char c)', '\t\n\treturn (c);\n'),
    testMain: `#include <unistd.h>
char\tto_lower(char c);
int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tchar\tc;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tc = to_lower(argv[1][i++]);
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['HELLO'], ['Hello, World 42'], ['abc'], ['']],
    ref: (a) => `${a[0].replace(/[A-Z]/g, (c) => c.toLowerCase())}\n`,
    solution: fn('char\tto_lower(char c)', `\tif (c >= 'A' && c <= 'Z')
\t\treturn (c + 32);
\treturn (c);
`),
  },

  repeatn: {
    rate: [1, 'logic'],
    title: { pt: 'Repetir um carácter n vezes', en: 'Repeating a character n times' },
    body: {
      pt: h`<p>Um contador que desce até 0 é a forma mais simples de repetir uma coisa <code>n</code> vezes:</p>
<pre>while (n &gt; 0)
{
	write(1, &amp;c, 1);
	n--;
}</pre>
<p>No <code>repeat_alpha</code>, <code>n</code> é a posição da letra no alfabeto («letras são números»).</p>`,
      en: h`<p>A counter going down to 0 is the simplest way to repeat something <code>n</code> times:</p>
<pre>while (n &gt; 0)
{
	write(1, &amp;c, 1);
	n--;
}</pre>
<p>In <code>repeat_alpha</code>, <code>n</code> is the letter's position in the alphabet ("letters are numbers").</p>`,
    },
    task: {
      pt: h`Escreve <code>put_n</code>, que escreve o carácter <code>c</code> exatamente <code>n</code> vezes.`,
      en: h`Write <code>put_n</code>, which writes the character <code>c</code> exactly <code>n</code> times.`,
    },
    kind: 'function',
    starter: fn('void\tput_n(char c, int n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_n(char c, int n);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_n(argv[1][0], atoi(argv[2]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['a', '3'], ['x', '0'], ['z', '26'], ['-', '1']],
    ref: (a) => `${a[0][0].repeat(Number(a[1]))}\n`,
    solution: fn('void\tput_n(char c, int n)', `\twhile (n > 0)
\t{
\t\twrite(1, &c, 1);
\t\tn--;
\t}
`),
  },

  atoisign: {
    rate: [3, 'both'],
    title: { pt: 'O atoi completo: espaços e sinal', en: 'The full atoi: spaces and sign' },
    body: {
      pt: h`<p>O <code>atoi</code> verdadeiro faz três coisas, por esta ordem:</p>
<ol><li>salta os espaços em branco: <code>' '</code> e <code>'\t'</code> a <code>'\r'</code> (<code>\t \n \v \f \r</code> estão seguidos na tabela ASCII);</li>
<li>lê <b>um</b> sinal, <code>-</code> ou <code>+</code>, se houver;</li>
<li>junta os algarismos.</li></ol>
<pre>while (*s == ' ' || (*s &gt;= '\t' &amp;&amp; *s &lt;= '\r'))
	s++;
if (*s == '-' || *s == '+')
	if (*s++ == '-')
		sign = -1;</pre>
<p><code>"--5"</code> dá 0: depois do primeiro <code>-</code> vem outro sinal, que não é algarismo.</p>`,
      en: h`<p>The real <code>atoi</code> does three things, in this order:</p>
<ol><li>skips whitespace: <code>' '</code> and <code>'\t'</code> to <code>'\r'</code> (<code>\t \n \v \f \r</code> sit next to each other in the ASCII table);</li>
<li>reads <b>one</b> sign, <code>-</code> or <code>+</code>, if there is one;</li>
<li>adds up the digits.</li></ol>
<pre>while (*s == ' ' || (*s &gt;= '\t' &amp;&amp; *s &lt;= '\r'))
	s++;
if (*s == '-' || *s == '+')
	if (*s++ == '-')
		sign = -1;</pre>
<p><code>"--5"</code> gives 0: after the first <code>-</code> comes another sign, which isn't a digit.</p>`,
    },
    task: {
      pt: h`Escreve <code>my_atoi</code>, que faz o mesmo que o <code>atoi</code> (podes contar que o resultado cabe num <code>int</code>).`,
      en: h`Write <code>my_atoi</code>, which does the same as <code>atoi</code> (you can count on the result fitting in an <code>int</code>).`,
    },
    kind: 'function',
    starter: fn('int\tmy_atoi(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tmy_atoi(char *s);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t{
\t\tput_nbr_t(my_atoi(argv[i++]));
\t\twrite(1, "\\n", 1);
\t}
\treturn (0);
}
`,
    tests: [['  42', '-42', '+7abc'], ['--5', 'abc', '   +-1'], ['\t\n -2147483648', '2147483647', '0']],
    ref: (a) => a.map((s) => {
      const m = s.match(/^[ \t\n\v\f\r]*([+-]?)([0-9]*)/);
      const v = Number(m[2] || 0) * (m[1] === '-' ? -1 : 1);
      return `${v || 0}\n`;
    }).join(''),
    solution: fn('int\tmy_atoi(char *s)', `\tlong\tn;
\tint\t\tsign;

\twhile (*s == ' ' || (*s >= '\\t' && *s <= '\\r'))
\t\ts++;
\tsign = 1;
\tif (*s == '-' || *s == '+')
\t\tif (*s++ == '-')
\t\t\tsign = -1;
\tn = 0;
\twhile (*s >= '0' && *s <= '9')
\t\tn = n * 10 + (*s++ - '0');
\treturn ((int)(n * sign));
`),
  },

  printf: {
    rate: [1, 'logic'],
    title: { pt: 'printf e atoi, quando são permitidas', en: 'printf and atoi, when they are allowed' },
    body: {
      pt: h`<p>Alguns exercícios (<code>do_op</code>, <code>pgcd</code>, <code>fprime</code>) deixam usar <code>printf</code> e <code>atoi</code>. Poupam muito trabalho:</p>
<pre>#include &lt;stdio.h&gt;    /* printf */
#include &lt;stdlib.h&gt;   /* atoi */

n = atoi(argv[1]);
printf("%d\n", n);              /* um int */
printf("%d %s %c\n", n, s, c);  /* int, string, char */</pre>
<p>Cuidado: o <code>printf</code> guarda o texto e só o escreve mais tarde, o <code>write</code> escreve logo. Se misturares os dois, a ordem da saída pode sair trocada. Num programa, usa um ou o outro.</p>`,
      en: h`<p>Some exercises (<code>do_op</code>, <code>pgcd</code>, <code>fprime</code>) allow <code>printf</code> and <code>atoi</code>. They save a lot of work:</p>
<pre>#include &lt;stdio.h&gt;    /* printf */
#include &lt;stdlib.h&gt;   /* atoi */

n = atoi(argv[1]);
printf("%d\n", n);              /* an int */
printf("%d %s %c\n", n, s, c);  /* int, string, char */</pre>
<p>Careful: <code>printf</code> keeps the text and only writes it later, <code>write</code> writes at once. If you mix the two, the output can come out in the wrong order. In one program, use one or the other.</p>`,
    },
    task: {
      pt: h`Com exatamente 2 argumentos (números), escreve a soma e o produto com <code>printf</code>: <code>2 3</code> → <code>5 6</code>. Caso contrário, escreve só <code>\n</code>.`,
      en: h`With exactly 2 arguments (numbers), write their sum and product with <code>printf</code>: <code>2 3</code> → <code>5 6</code>. Otherwise, write only <code>\n</code>.`,
    },
    kind: 'program',
    starter: `#include <stdio.h>\n#include <stdlib.h>\n\nint\tmain(int argc, char **argv)\n{\n\t\n\tprintf("\\n");\n\treturn (0);\n}\n`,
    tests: [['2', '3'], ['-4', '10'], ['0', '0'], [], ['1']],
    ref: (a) => (a.length === 2 ? `${Number(a[0]) + Number(a[1])} ${Number(a[0]) * Number(a[1])}\n` : '\n'),
    solution: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\tint\ta;
\tint\tb;

\tif (argc == 3)
\t{
\t\ta = atoi(argv[1]);
\t\tb = atoi(argv[2]);
\t\tprintf("%d %d\\n", a + b, a * b);
\t}
\telse
\t\tprintf("\\n");
\treturn (0);
}
`,
  },

  returnptr: {
    rate: [2, 'logic'],
    title: { pt: 'Devolver um ponteiro ou NULL', en: 'Returning a pointer or NULL' },
    body: {
      pt: h`<p>Funções como <code>ft_strpbrk</code> não devolvem uma posição, devolvem um <b>ponteiro</b> para o carácter encontrado, ou <code>NULL</code> (o ponteiro 0) se não houver.</p>
<pre>while (*s)
{
	if (*s == c)
		return (s);      /* aponta para dentro da string */
	s++;
}
return (0);              /* ou NULL, com &lt;stddef.h&gt; */</pre>
<p>Quem recebe testa <code>if (p)</code> antes de usar.</p>`,
      en: h`<p>Functions like <code>ft_strpbrk</code> don't return a position, they return a <b>pointer</b> to the character found, or <code>NULL</code> (pointer 0) if there's none.</p>
<pre>while (*s)
{
	if (*s == c)
		return (s);      /* points inside the string */
	s++;
}
return (0);              /* or NULL, with &lt;stddef.h&gt; */</pre>
<p>Whoever gets it tests <code>if (p)</code> before using it.</p>`,
    },
    task: {
      pt: h`Escreve <code>find_char</code>: devolve um ponteiro para o primeiro <code>c</code> em <code>s</code>, ou 0 se não houver.`,
      en: h`Write <code>find_char</code>: return a pointer to the first <code>c</code> in <code>s</code>, or 0 if there is none.`,
    },
    kind: 'function',
    starter: fn('char\t*find_char(char *s, char c)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
char\t*find_char(char *s, char c);
int\tmain(int argc, char **argv)
{
\tchar\t*p;

\t(void)argc;
\tp = find_char(argv[1], argv[2][0]);
\tif (!p)
\t\twrite(1, "NULL", 4);
\twhile (p && *p)
\t\twrite(1, p++, 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello', 'l'], ['hello', 'z'], ['abc', 'a'], ['', 'x']],
    ref: (a) => {
      const i = a[0].indexOf(a[1][0]);
      return `${i < 0 ? 'NULL' : a[0].slice(i)}\n`;
    },
    solution: fn('char\t*find_char(char *s, char c)', `\twhile (*s)
\t{
\t\tif (*s == c)
\t\t\treturn (s);
\t\ts++;
\t}
\treturn (0);
`),
  },

  eachline: {
    rate: [1, 'logic'],
    title: { pt: 'Cada argumento numa linha', en: 'Each argument on its own line' },
    body: {
      pt: h`<p>Alguns programas (<code>str_capitalizer</code>, <code>rstr_capitalizer</code>) tratam <b>todos</b> os argumentos, um por linha. Sem argumentos, só escrevem <code>\n</code>.</p>
<pre>if (argc == 1)
	write(1, "\n", 1);
i = 1;
while (i &lt; argc)
{
	/* trata argv[i] */
	write(1, "\n", 1);
	i++;
}</pre>`,
      en: h`<p>Some programs (<code>str_capitalizer</code>, <code>rstr_capitalizer</code>) handle <b>every</b> argument, one per line. With no arguments, they only write <code>\n</code>.</p>
<pre>if (argc == 1)
	write(1, "\n", 1);
i = 1;
while (i &lt; argc)
{
	/* handle argv[i] */
	write(1, "\n", 1);
	i++;
}</pre>`,
    },
    task: {
      pt: h`Escreve cada argumento numa linha. Sem argumentos, escreve só <code>\n</code>.`,
      en: h`Write each argument on its own line. With no arguments, write only <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['a', 'b c'], [], ['one'], ['', 'x']],
    ref: (a) => (a.length ? a.map((x) => `${x}\n`).join('') : '\n'),
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\ti;
\tint\tj;

\tif (argc == 1)
\t\twrite(1, "\\n", 1);
\ti = 1;
\twhile (i < argc)
\t{
\t\tj = 0;
\t\twhile (argv[i][j])
\t\t\twrite(1, &argv[i][j++], 1);
\t\twrite(1, "\\n", 1);
\t\ti++;
\t}
\treturn (0);
}
`,
  },

  abs: {
    rate: [1, 'math'],
    title: { pt: 'Valor absoluto e distância', en: 'Absolute value and distance' },
    body: {
      pt: h`<p>O valor absoluto tira o sinal: <code>-5</code> → 5. A distância entre dois números é o valor absoluto da diferença:</p>
<pre>d = a - b;
if (d &lt; 0)
	d = -d;</pre>
<p>No <code>ft_range</code>, de <code>start</code> a <code>end</code> há <code>|end - start| + 1</code> números (os dois incluídos).</p>`,
      en: h`<p>The absolute value drops the sign: <code>-5</code> → 5. The distance between two numbers is the absolute value of the difference:</p>
<pre>d = a - b;
if (d &lt; 0)
	d = -d;</pre>
<p>In <code>ft_range</code>, from <code>start</code> to <code>end</code> there are <code>|end - start| + 1</code> numbers (both included).</p>`,
    },
    task: {
      pt: h`Escreve <code>dist</code>: devolve a distância entre <code>a</code> e <code>b</code>.`,
      en: h`Write <code>dist</code>: return the distance between <code>a</code> and <code>b</code>.`,
    },
    kind: 'function',
    starter: fn('int\tdist(int a, int b)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tdist(int a, int b);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(dist(atoi(argv[1]), atoi(argv[2])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['3', '10'], ['10', '3'], ['-4', '4'], ['7', '7'], ['-10', '-2']],
    ref: (a) => `${Math.abs(Number(a[0]) - Number(a[1]))}\n`,
    solution: fn('int\tdist(int a, int b)', `\tint\td;

\td = a - b;
\tif (d < 0)
\t\td = -d;
\treturn (d);
`),
  },

  step: {
    rate: [2, 'both'],
    title: { pt: 'Contar para cima ou para baixo', en: 'Counting up or down' },
    body: {
      pt: h`<p>Para ir de <code>a</code> até <code>b</code> nos dois sentidos, escolhes o passo: <code>+1</code> se <code>a &lt;= b</code>, <code>-1</code> se não. E vais até chegares a <code>b</code>, incluído:</p>
<pre>step = 1;
if (a &gt; b)
	step = -1;
i = 0;
while (1)
{
	tab[i++] = a;
	if (a == b)
		break ;     /* ou um while (a != b + step) */
	a += step;
}</pre>
<p>É o coração do <code>ft_range</code> e do <code>ft_rrange</code> (este começa no <code>end</code>).</p>`,
      en: h`<p>To go from <code>a</code> to <code>b</code> in either direction, pick the step: <code>+1</code> if <code>a &lt;= b</code>, <code>-1</code> if not. And go until you reach <code>b</code>, included:</p>
<pre>step = 1;
if (a &gt; b)
	step = -1;
i = 0;
while (1)
{
	tab[i++] = a;
	if (a == b)
		break ;     /* or a while (a != b + step) */
	a += step;
}</pre>
<p>It's the core of <code>ft_range</code> and <code>ft_rrange</code> (that one starts at <code>end</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>fill_range</code>: enche <code>tab</code> com todos os inteiros de <code>a</code> até <code>b</code> (incluídos), no sentido certo. <code>tab</code> tem espaço que chegue.`,
      en: h`Write <code>fill_range</code>: fill <code>tab</code> with every integer from <code>a</code> to <code>b</code> (included), in the right direction. <code>tab</code> has enough room.`,
    },
    kind: 'function',
    starter: fn('void\tfill_range(int *tab, int a, int b)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tfill_range(int *tab, int a, int b);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ttab[64];
\tint\ta;
\tint\tb;
\tint\tn;
\tint\ti;

\t(void)argc;
\ta = atoi(argv[1]);
\tb = atoi(argv[2]);
\tn = (a > b ? a - b : b - a) + 1;
\tfill_range(tab, a, b);
\ti = 0;
\twhile (i < n)
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(tab[i++]);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '3'], ['3', '1'], ['0', '0'], ['-2', '2'], ['5', '-1']],
    ref: (a) => {
      const [x, y] = a.map(Number);
      const out = [];
      for (let v = x; ; v += x <= y ? 1 : -1) { out.push(v); if (v === y) break; }
      return `${out.join(' ')}\n`;
    },
    solution: fn('void\tfill_range(int *tab, int a, int b)', `\tint\tstep;
\tint\ti;

\tstep = 1;
\tif (a > b)
\t\tstep = -1;
\ti = 0;
\ttab[i++] = a;
\twhile (a != b)
\t{
\t\ta += step;
\t\ttab[i++] = a;
\t}
`),
  },

  fillback: {
    rate: [3, 'both'],
    title: { pt: 'Encher uma string do fim para o início', en: 'Filling a string from the end' },
    body: {
      pt: h`<p><code>n % 10</code> dá o <b>último</b> algarismo. Para pôr os algarismos numa string pela ordem certa, sabes primeiro o tamanho e enches do fim para o início:</p>
<pre>s = malloc(len + 1);
s[len] = '\0';
while (len &gt; 0)
{
	s[--len] = n % 10 + '0';
	n = n / 10;
}</pre>
<p>Com o «quantos caracteres tem um número» e um <code>'-'</code> em <code>s[0]</code> para os negativos, tens o <code>ft_itoa</code>.</p>`,
      en: h`<p><code>n % 10</code> gives the <b>last</b> digit. To put the digits in a string in the right order, find the size first and fill from the end to the start:</p>
<pre>s = malloc(len + 1);
s[len] = '\0';
while (len &gt; 0)
{
	s[--len] = n % 10 + '0';
	n = n / 10;
}</pre>
<p>With "how many characters a number has" and a <code>'-'</code> in <code>s[0]</code> for negatives, you have <code>ft_itoa</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>utoa</code>: devolve uma string nova (com <code>malloc</code>) com <code>n</code> escrito em decimal (<code>n</code> nunca é negativo).`,
      en: h`Write <code>utoa</code>: return a new string (with <code>malloc</code>) with <code>n</code> written in decimal (<code>n</code> is never negative).`,
    },
    kind: 'function',
    starter: lib('char\t*utoa(unsigned int n)', '\t\n\treturn (NULL);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\t*utoa(unsigned int n);
int\tmain(int argc, char **argv)
{
\tchar\t*s;
\tint\t\ti;

\t(void)argc;
\ts = utoa(atoi(argv[1]));
\tif (!s)
\t\treturn (write(1, "NULL\\n", 5), 0);
\ti = 0;
\twrite(1, "[", 1);
\twhile (s[i])
\t\twrite(1, &s[i++], 1);
\twrite(1, "]\\n", 2);
\tfree(s);
\treturn (0);
}
`,
    tests: [['0'], ['7'], ['42'], ['1000'], ['2147483647']],
    ref: (a) => `[${Number(a[0])}]\n`,
    solution: lib('char\t*utoa(unsigned int n)', `\tchar\t\t\t*s;
\tunsigned int\tx;
\tint\t\t\t\tlen;

\tlen = 1;
\tx = n;
\twhile (x >= 10)
\t{
\t\tx = x / 10;
\t\tlen++;
\t}
\ts = malloc(len + 1);
\tif (!s)
\t\treturn (NULL);
\ts[len] = '\\0';
\twhile (len > 0)
\t{
\t\ts[--len] = n % 10 + '0';
\t\tn = n / 10;
\t}
\treturn (s);
`),
  },

  cp_split: {
    checkpoint: true,
    uses: ['words', 'ndup', 'tab'],
    rate: [4, 'logic'],
    title: { pt: 'Teste: um mini split', en: 'Test: a mini split' },
    body: {
      pt: h`<p>O ensaio geral do <code>ft_split</code>: aqui as palavras estão separadas por um carácter que te dão. Pensa em três passos:</p>
<ol><li>contar as palavras (para o tamanho do array);</li><li>para cada palavra, encontrar o início e o comprimento e copiá-la;</li><li>pôr <code>NULL</code> no fim.</li></ol>`,
      en: h`<p>The dress rehearsal for <code>ft_split</code>: here the words are separated by a character you're given. Think in three steps:</p>
<ol><li>count the words (for the array's size);</li><li>for each word, find its start and length and copy it;</li><li>put <code>NULL</code> at the end.</li></ol>`,
    },
    task: {
      pt: h`Escreve <code>split_char</code>: devolve um array terminado em <code>NULL</code> com as palavras de <code>s</code> separadas por um ou mais <code>c</code>: <code>"a,b,,c"</code> com <code>','</code> → <code>{"a", "b", "c", NULL}</code>.`,
      en: h`Write <code>split_char</code>: return a <code>NULL</code>-terminated array with the words of <code>s</code> separated by one or more <code>c</code>: <code>"a,b,,c"</code> with <code>','</code> → <code>{"a", "b", "c", NULL}</code>.`,
    },
    kind: 'function',
    starter: lib('char\t**split_char(char *s, char c)', '\t\n\treturn (NULL);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\t**split_char(char *s, char c);
int\tmain(int argc, char **argv)
{
\tchar\t**tab;
\tint\t\ti;
\tint\t\tj;

\t(void)argc;
\ttab = split_char(argv[1], argv[2][0]);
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
    tests: [['a,b,,c', ','], [',,hello,,', ','], ['', ','], ['abc', ','], ['1-22-333', '-']],
    ref: (a) => `${a[0].split(a[1][0]).filter(Boolean).map((w) => `[${w}]`).join('')}\n`,
    solution: `#include <stdlib.h>

int\tcount_words(char *s, char c)
{
\tint\tn;
\tint\ti;

\tn = 0;
\ti = 0;
\twhile (s[i])
\t{
\t\tif (s[i] != c && (i == 0 || s[i - 1] == c))
\t\t\tn++;
\t\ti++;
\t}
\treturn (n);
}

char\t*ndup(char *s, int n)
{
\tchar\t*d;
\tint\t\ti;

\td = malloc(n + 1);
\tif (!d)
\t\treturn (NULL);
\ti = -1;
\twhile (++i < n)
\t\td[i] = s[i];
\td[n] = '\\0';
\treturn (d);
}

char\t**split_char(char *s, char c)
{
\tchar\t**tab;
\tint\t\tw;
\tint\t\tlen;

\ttab = malloc(sizeof(char *) * (count_words(s, c) + 1));
\tif (!tab)
\t\treturn (NULL);
\tw = 0;
\twhile (*s)
\t{
\t\twhile (*s == c)
\t\t\ts++;
\t\tlen = 0;
\t\twhile (s[len] && s[len] != c)
\t\t\tlen++;
\t\tif (len > 0)
\t\t\ttab[w++] = ndup(s, len);
\t\ts += len;
\t}
\ttab[w] = NULL;
\treturn (tab);
}
`,
  },

  listsort: {
    rate: [3, 'logic'],
    title: { pt: 'Ordenar uma lista trocando os dados', en: 'Sorting a list by swapping the data' },
    body: {
      pt: h`<p>Numa lista, trocar nós de lugar obriga a mexer em vários <code>next</code>. É mais simples deixar os nós onde estão e trocar só os <code>data</code>. O bubble sort fica igual ao dos arrays:</p>
<pre>cur = lst;
while (cur &amp;&amp; cur-&gt;next)
{
	if (cur-&gt;data &gt; cur-&gt;next-&gt;data)
	{
		tmp = cur-&gt;data;
		cur-&gt;data = cur-&gt;next-&gt;data;
		cur-&gt;next-&gt;data = tmp;
		cur = lst;          /* recomeça */
	}
	else
		cur = cur-&gt;next;
}</pre>
<p>No <code>sort_list</code>, em vez de <code>&gt;</code> usas a função <code>cmp</code> que te dão (<code>cmp(a, b) == 0</code> quer dizer «fora de ordem»).</p>`,
      en: h`<p>In a list, moving nodes around means changing several <code>next</code>s. It's simpler to leave the nodes where they are and only swap the <code>data</code>. Bubble sort stays the same as for arrays:</p>
<pre>cur = lst;
while (cur &amp;&amp; cur-&gt;next)
{
	if (cur-&gt;data &gt; cur-&gt;next-&gt;data)
	{
		tmp = cur-&gt;data;
		cur-&gt;data = cur-&gt;next-&gt;data;
		cur-&gt;next-&gt;data = tmp;
		cur = lst;          /* start over */
	}
	else
		cur = cur-&gt;next;
}</pre>
<p>In <code>sort_list</code>, instead of <code>&gt;</code> you use the <code>cmp</code> function you're given (<code>cmp(a, b) == 0</code> means "out of order").</p>`,
    },
    task: {
      pt: h`Escreve <code>sort_ints</code>, que ordena a lista por ordem crescente de <code>data</code>, trocando os dados.`,
      en: h`Write <code>sort_ints</code>, which sorts the list in increasing order of <code>data</code>, by swapping the data.`,
    },
    kind: 'function',
    starter: `#include <stddef.h>\n\n${NODE}\nvoid\tsort_ints(t_node *lst)\n{\n\t\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${LIST_MAIN}void\tsort_ints(t_node *lst);
${NBR}${PRINT_LIST}int\tmain(int argc, char **argv)
{
\tt_node\t*lst;

\tlst = build(argc, argv);
\tsort_ints(lst);
\tprint_list(lst);
\treturn (0);
}
`,
    tests: [['3', '1', '2'], [], ['5'], ['9', '-1', '4', '4', '0']],
    ref: (a) => `${a.map(Number).sort((x, y) => x - y).join(' ')}\n`,
    solution: `#include <stddef.h>

${NODE}
void\tsort_ints(t_node *lst)
{
\tt_node\t*cur;
\tint\t\ttmp;

\tcur = lst;
\twhile (cur && cur->next)
\t{
\t\tif (cur->data > cur->next->data)
\t\t{
\t\t\ttmp = cur->data;
\t\t\tcur->data = cur->next->data;
\t\t\tcur->next->data = tmp;
\t\t\tcur = lst;
\t\t}
\t\telse
\t\t\tcur = cur->next;
\t}
}
`,
  },

  voidptr: {
    rate: [3, 'logic'],
    title: { pt: 'void *: um ponteiro para qualquer coisa', en: 'void *: a pointer to anything' },
    body: {
      pt: h`<p>No <code>t_list</code> do exame, o <code>data</code> é um <code>void *</code>: um endereço sem tipo, que pode apontar para um <code>int</code>, uma string, o que for. Para ler o que lá está, dizes primeiro o tipo com um cast:</p>
<pre>int	x = *(int *)p;      /* p aponta para um int */
char	*s = (char *)p;     /* p aponta para uma string */</pre>
<p>As funções <code>cmp</code> do <code>ft_list_remove_if</code> e do <code>sort_list</code> recebem <code>void *</code> e fazem este cast lá dentro. Tu só passas os ponteiros.</p>`,
      en: h`<p>In the exam's <code>t_list</code>, <code>data</code> is a <code>void *</code>: an address with no type, which can point to an <code>int</code>, a string, anything. To read what's there, first state the type with a cast:</p>
<pre>int	x = *(int *)p;      /* p points to an int */
char	*s = (char *)p;     /* p points to a string */</pre>
<p>The <code>cmp</code> functions of <code>ft_list_remove_if</code> and <code>sort_list</code> take <code>void *</code> and do this cast inside. You just pass the pointers.</p>`,
    },
    task: {
      pt: h`Escreve <code>same_int</code>: <code>a</code> e <code>b</code> apontam para <code>int</code>; devolve 1 se os dois valores forem iguais, e 0 se não.`,
      en: h`Write <code>same_int</code>: <code>a</code> and <code>b</code> point to <code>int</code>s; return 1 if both values are equal, and 0 if not.`,
    },
    kind: 'function',
    starter: fn('int\tsame_int(void *a, void *b)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tsame_int(void *a, void *b);
int\tmain(int argc, char **argv)
{
\tint\tx;
\tint\ty;

\t(void)argc;
\tx = atoi(argv[1]);
\ty = atoi(argv[2]);
\twrite(1, same_int(&x, &y) ? "1\\n" : "0\\n", 2);
\treturn (0);
}
`,
    tests: [['3', '3'], ['3', '4'], ['-1', '-1'], ['0', '100']],
    ref: (a) => (Number(a[0]) === Number(a[1]) ? '1\n' : '0\n'),
    solution: fn('int\tsame_int(void *a, void *b)', '\treturn (*(int *)a == *(int *)b);\n'),
  },

  removemid: {
    rate: [4, 'logic'],
    title: { pt: 'Apagar nós a meio de uma lista', en: 'Removing nodes in the middle of a list' },
    body: {
      pt: h`<p>Para tirar um nó a meio, o nó <b>anterior</b> passa a apontar para o seguinte, e depois libertas o nó. A forma mais curta de tratar o primeiro e os do meio da mesma maneira: andar com um ponteiro para o <code>next</code> (ou para o <code>begin</code>):</p>
<pre>while (*begin)
{
	if ((*begin)-&gt;data == v)
	{
		tmp = *begin;
		*begin = tmp-&gt;next;      /* salta o nó */
		free(tmp);
	}
	else
		begin = &amp;(*begin)-&gt;next; /* avança */
}</pre>
<p>Quando apagas, <b>não</b> avanças: o nó seguinte passou para o lugar deste e também tem de ser visto.</p>`,
      en: h`<p>To take out a node in the middle, the <b>previous</b> node now points to the next one, and then you free the node. The shortest way to treat the first one and the middle ones alike: walk with a pointer to the <code>next</code> (or to <code>begin</code>):</p>
<pre>while (*begin)
{
	if ((*begin)-&gt;data == v)
	{
		tmp = *begin;
		*begin = tmp-&gt;next;      /* skip the node */
		free(tmp);
	}
	else
		begin = &amp;(*begin)-&gt;next; /* move on */
}</pre>
<p>When you remove, you <b>don't</b> move on: the next node took this one's place and must be checked too.</p>`,
    },
    task: {
      pt: h`Escreve <code>remove_value</code>: tira e liberta da lista todos os nós com <code>data == v</code>. O teste passa <code>v</code> primeiro e depois a lista.`,
      en: h`Write <code>remove_value</code>: remove from the list, and free, every node with <code>data == v</code>. The test passes <code>v</code> first and then the list.`,
    },
    kind: 'function',
    starter: `#include <stdlib.h>\n\n${NODE}\nvoid\tremove_value(t_node **begin, int v)\n{\n\t\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${LIST_MAIN}void\tremove_value(t_node **begin, int v);
${NBR}${PRINT_LIST}int\tmain(int argc, char **argv)
{
\tt_node\t*lst;

\tlst = build(argc - 1, argv + 1);
\tremove_value(&lst, atoi(argv[1]));
\tprint_list(lst);
\treturn (0);
}
`,
    tests: [['2', '1', '2', '3', '2'], ['5', '5', '5'], ['9', '1', '2'], ['1'], ['4', '4', '1', '4', '4', '2', '4']],
    ref: (a) => `${a.slice(1).filter((x) => x !== a[0]).join(' ')}\n`,
    solution: `#include <stdlib.h>

${NODE}
void\tremove_value(t_node **begin, int v)
{
\tt_node\t*tmp;

\twhile (*begin)
\t{
\t\tif ((*begin)->data == v)
\t\t{
\t\t\ttmp = *begin;
\t\t\t*begin = tmp->next;
\t\t\tfree(tmp);
\t\t}
\t\telse
\t\t\tbegin = &(*begin)->next;
\t}
}
`,
  },

  grid: {
    rate: [2, 'logic'],
    title: { pt: 'Grelhas: char ** e t_point', en: 'Grids: char ** and t_point' },
    body: {
      pt: h`<p>Uma grelha é um array de linhas: <code>tab[y]</code> é a linha <code>y</code> e <code>tab[y][x]</code> a casa na coluna <code>x</code>. Atenção à ordem: primeiro a linha (<code>y</code>), depois a coluna (<code>x</code>).</p>
<pre>typedef struct s_point
{
	int	x;      /* largura, coluna */
	int	y;      /* altura, linha */
}	t_point;

y = 0;
while (y &lt; size.y)
{
	x = 0;
	while (x &lt; size.x)
	{
		/* tab[y][x] */
		x++;
	}
	y++;
}</pre>
<p>Um <code>t_point</code> passado assim (sem <code>*</code>) é uma cópia: lês os campos com <code>.</code>, como <code>size.x</code>.</p>`,
      en: h`<p>A grid is an array of rows: <code>tab[y]</code> is row <code>y</code> and <code>tab[y][x]</code> the cell in column <code>x</code>. Mind the order: row first (<code>y</code>), then column (<code>x</code>).</p>
<pre>typedef struct s_point
{
	int	x;      /* width, column */
	int	y;      /* height, row */
}	t_point;

y = 0;
while (y &lt; size.y)
{
	x = 0;
	while (x &lt; size.x)
	{
		/* tab[y][x] */
		x++;
	}
	y++;
}</pre>
<p>A <code>t_point</code> passed like this (no <code>*</code>) is a copy: you read its fields with <code>.</code>, as in <code>size.x</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>count_in_grid</code>: devolve quantas casas da grelha têm o carácter <code>c</code>. O teste passa <code>c</code> e depois as linhas.`,
      en: h`Write <code>count_in_grid</code>: return how many cells of the grid hold the character <code>c</code>. The test passes <code>c</code> and then the rows.`,
    },
    kind: 'function',
    starter: `${POINT}\nint\tcount_in_grid(char **tab, t_point size, char c)\n{\n\t\n\treturn (0);\n}\n`,
    testMain: `#include <unistd.h>
${POINT}
int\tcount_in_grid(char **tab, t_point size, char c);
${NBR}int\tmain(int argc, char **argv)
{
\tt_point\tsize;

\tsize.y = argc - 2;
\tsize.x = 0;
\twhile (argv[2][size.x])
\t\tsize.x++;
\tput_nbr_t(count_in_grid(argv + 2, size, argv[1][0]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '101', '010', '111'], ['x', 'abc', 'def'], ['a', 'a'], ['#', '#.#', '.#.']],
    ref: (a) => `${a.slice(1).join('').split('').filter((c) => c === a[0][0]).length}\n`,
    solution: `${POINT}
int\tcount_in_grid(char **tab, t_point size, char c)
{
\tint\tx;
\tint\ty;
\tint\tn;

\tn = 0;
\ty = 0;
\twhile (y < size.y)
\t{
\t\tx = 0;
\t\twhile (x < size.x)
\t\t{
\t\t\tif (tab[y][x] == c)
\t\t\t\tn++;
\t\t\tx++;
\t\t}
\t\ty++;
\t}
\treturn (n);
}
`,
  },

  cp_region: {
    checkpoint: true,
    uses: ['grid', 'recur'],
    rate: [4, 'logic'],
    title: { pt: 'Teste: pintar e contar uma zona', en: 'Test: painting and counting an area' },
    body: {
      pt: h`<p>A recursão que se espalha, agora em 2D e a contar. Cada casa pintada conta 1, mais o que as 4 vizinhas pintarem:</p>
<pre>return (1 + fill(..., x - 1, y) + fill(..., x + 1, y)
	+ fill(..., x, y - 1) + fill(..., x, y + 1));</pre>
<p>Os limites agora são quatro: <code>x &lt; 0</code>, <code>y &lt; 0</code>, <code>x &gt;= size.x</code> e <code>y &gt;= size.y</code>. Testa-os <b>antes</b> de leres <code>tab[y][x]</code>.</p>`,
      en: h`<p>Recursion that spreads, now in 2D and counting. Each painted cell counts 1, plus whatever its 4 neighbours paint:</p>
<pre>return (1 + fill(..., x - 1, y) + fill(..., x + 1, y)
	+ fill(..., x, y - 1) + fill(..., x, y + 1));</pre>
<p>There are four limits now: <code>x &lt; 0</code>, <code>y &lt; 0</code>, <code>x &gt;= size.x</code> and <code>y &gt;= size.y</code>. Check them <b>before</b> reading <code>tab[y][x]</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>region_size</code>: troca por <code>'F'</code> a casa <code>p</code> e todas as ligadas a ela (cima, baixo, esquerda, direita) com o mesmo carácter, e devolve quantas pintou. O teste escreve o número e a grelha.`,
      en: h`Write <code>region_size</code>: replace with <code>'F'</code> cell <code>p</code> and every cell connected to it (up, down, left, right) with the same character, and return how many it painted. The test prints the number and the grid.`,
    },
    kind: 'function',
    starter: `${POINT}\nint\tregion_size(char **tab, t_point size, t_point p)\n{\n\t\n\treturn (0);\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${POINT}
int\tregion_size(char **tab, t_point size, t_point p);
${NBR}int\tmain(int argc, char **argv)
{
\tt_point\tsize;
\tt_point\tp;
\tint\t\ti;

\tp.x = atoi(argv[1]);
\tp.y = atoi(argv[2]);
\tsize.y = argc - 3;
\tsize.x = 0;
\twhile (argv[3][size.x])
\t\tsize.x++;
\tput_nbr_t(region_size(argv + 3, size, p));
\twrite(1, "\\n", 1);
\ti = 3;
\twhile (i < argc)
\t{
\t\twrite(1, argv[i], size.x);
\t\twrite(1, "\\n", 1);
\t\ti++;
\t}
\treturn (0);
}
`,
    tests: [['0', '0', '1100', '1001', '0111'], ['3', '2', '1100', '1001', '0111'], ['1', '1', '000', '000', '000'], ['0', '0', 'a'], ['2', '0', 'aab', 'bab', 'bbb']],
    ref: (a) => regionRef(a.slice(2), Number(a[0]), Number(a[1])),
    solution: `${POINT}
static int\tfill(char **tab, t_point size, int x, int y, char old)
{
\tif (x < 0 || y < 0 || x >= size.x || y >= size.y || tab[y][x] != old)
\t\treturn (0);
\ttab[y][x] = 'F';
\treturn (1 + fill(tab, size, x - 1, y, old) + fill(tab, size, x + 1, y, old)
\t\t+ fill(tab, size, x, y - 1, old) + fill(tab, size, x, y + 1, old));
}

int\tregion_size(char **tab, t_point size, t_point p)
{
\treturn (fill(tab, size, p.x, p.y, tab[p.y][p.x]));
}
`,
  },
};
