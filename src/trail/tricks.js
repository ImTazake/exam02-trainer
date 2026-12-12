// Optional trail lessons with tricks for write, return and if / else: shorter code with
// the same tools. They have a challenge but don't count for the progress.
import { h, NBR, PROGRAM, fn } from './helpers.js';

const isAlnum = (c) => /[A-Za-z0-9]/.test(c);
const isBlank = (c) => c === ' ' || c === '\t';

export const TRICKS = {
  w_sub: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: 'write: escrever um pedaço de uma string', en: 'write: writing a piece of a string' },
    body: {
      pt: h`<p>O <code>write</code> recebe um endereço e um número de bytes. O endereço não tem de ser o início da string: <code>s + i</code> (ou <code>&amp;s[i]</code>) é a string a partir da posição <code>i</code>.</p>
<pre>write(1, s + 6, 5);      /* "hello world" → world */
write(1, "abc" + 1, 2);  /* bc */
write(2, "Error\n", 6);  /* 2 é a saída de erro */</pre>
<p>Assim, quando sabes onde começa e quanto mede uma palavra, escreves-la numa chamada em vez de um ciclo.</p>`,
      en: h`<p><code>write</code> takes an address and a number of bytes. The address doesn't have to be the start of the string: <code>s + i</code> (or <code>&amp;s[i]</code>) is the string from position <code>i</code> on.</p>
<pre>write(1, s + 6, 5);      /* "hello world" → world */
write(1, "abc" + 1, 2);  /* bc */
write(2, "Error\n", 6);  /* 2 is the error output */</pre>
<p>So when you know where a word starts and how long it is, you write it in one call instead of a loop.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_sub</code>: escreve os <code>len</code> caracteres de <code>s</code> a partir da posição <code>start</code>, com uma só chamada a <code>write</code>.`,
      en: h`Write <code>put_sub</code>: write the <code>len</code> characters of <code>s</code> from position <code>start</code>, with a single call to <code>write</code>.`,
    },
    kind: 'function',
    starter: fn('void\tput_sub(char *s, int start, int len)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_sub(char *s, int start, int len);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_sub(argv[1], atoi(argv[2]), atoi(argv[3]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world', '6', '5'], ['abcdef', '0', '3'], ['abc', '1', '0'], ['42 Lisboa', '3', '6']],
    ref: (a) => `${a[0].substr(Number(a[1]), Number(a[2]))}\n`,
    solution: fn('void\tput_sub(char *s, int start, int len)', '\twrite(1, s + start, len);\n'),
  },

  w_lit: {
    optional: true,
    rate: [2, 'both'],
    title: { pt: 'write: escolher o carácter numa string', en: 'write: picking the character from a string' },
    body: {
      pt: h`<p>Uma string escrita no código é um array como os outros: <code>"0123456789abcdef"[11]</code> é <code>'b'</code>. Juntando o <code>&amp;</code>, escreves o carácter certo sem <code>if</code> nem contas com <code>'a'</code>:</p>
<pre>write(1, &amp;"0123456789abcdef"[d], 1);   /* algarismo hexadecimal */
write(1, &amp;"01"[n &amp; 1], 1);              /* um bit */
write(1, &amp;"-0+"[sign + 1], 1);          /* sinal: -1, 0 ou 1 */</pre>
<p>É a forma mais curta de escrever algarismos em qualquer base (<code>print_hex</code>, <code>print_bits</code>).</p>`,
      en: h`<p>A string written in the code is an array like any other: <code>"0123456789abcdef"[11]</code> is <code>'b'</code>. Add the <code>&amp;</code> and you write the right character with no <code>if</code> and no arithmetic with <code>'a'</code>:</p>
<pre>write(1, &amp;"0123456789abcdef"[d], 1);   /* hexadecimal digit */
write(1, &amp;"01"[n &amp; 1], 1);              /* one bit */
write(1, &amp;"-0+"[sign + 1], 1);          /* sign: -1, 0 or 1 */</pre>
<p>It's the shortest way to write digits in any base (<code>print_hex</code>, <code>print_bits</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>put_hex_digit</code>: escreve o algarismo hexadecimal de <code>d</code> (0 a 15, em minúsculas), com um só <code>write</code> e sem <code>if</code>.`,
      en: h`Write <code>put_hex_digit</code>: write the hexadecimal digit of <code>d</code> (0 to 15, lower case), with one <code>write</code> and no <code>if</code>.`,
    },
    kind: 'function',
    starter: fn('void\tput_hex_digit(int d)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_hex_digit(int d);
int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t\tput_hex_digit(atoi(argv[i++]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0', '9', '10', '15'], ['12', '1', '14'], ['11']],
    ref: (a) => `${a.map((x) => Number(x).toString(16)).join('')}\n`,
    solution: fn('void\tput_hex_digit(int d)', '\twrite(1, &"0123456789abcdef"[d], 1);\n'),
  },

  cmp01: {
    optional: true,
    rate: [2, 'both'],
    title: { pt: 'Uma comparação vale 0 ou 1', en: 'A comparison is worth 0 or 1' },
    body: {
      pt: h`<p>Em C, <code>a == b</code>, <code>a &lt; b</code> e companhia dão um <code>int</code>: 1 se for verdade, 0 se não. Dá para usar isso diretamente:</p>
<pre>return (a == b);              /* em vez de if (...) return (1); return (0); */
count += (s[i] == c);         /* soma 1 só quando é igual */
sign = (n &gt; 0) - (n &lt; 0);     /* 1, 0 ou -1 */</pre>
<p>E ao contrário: num <code>if</code> ou <code>while</code>, qualquer valor diferente de 0 conta como verdade. Por isso <code>while (s[i])</code> pára no <code>'\0'</code> e <code>if (!p)</code> quer dizer «se <code>p</code> é NULL».</p>`,
      en: h`<p>In C, <code>a == b</code>, <code>a &lt; b</code> and friends give an <code>int</code>: 1 if true, 0 if not. You can use that directly:</p>
<pre>return (a == b);              /* instead of if (...) return (1); return (0); */
count += (s[i] == c);         /* adds 1 only when equal */
sign = (n &gt; 0) - (n &lt; 0);     /* 1, 0 or -1 */</pre>
<p>And the other way round: in an <code>if</code> or <code>while</code>, any value other than 0 counts as true. That's why <code>while (s[i])</code> stops at <code>'\0'</code> and <code>if (!p)</code> means "if <code>p</code> is NULL".</p>`,
    },
    task: {
      pt: h`Escreve <code>sign</code>: devolve 1 se <code>n</code> for positivo, -1 se for negativo e 0 se for 0. Experimenta fazê-lo numa só linha.`,
      en: h`Write <code>sign</code>: return 1 if <code>n</code> is positive, -1 if negative and 0 if it's 0. Try doing it in a single line.`,
    },
    kind: 'function',
    starter: fn('int\tsign(int n)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tsign(int n);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t{
\t\tput_nbr_t(sign(atoi(argv[i++])));
\t\twrite(1, "\\n", 1);
\t}
\treturn (0);
}
`,
    tests: [['-5', '0', '7'], ['-2147483648', '2147483647'], ['1', '-1']],
    ref: (a) => a.map((x) => `${Math.sign(Number(x))}\n`).join(''),
    solution: fn('int\tsign(int n)', '\treturn ((n > 0) - (n < 0));\n'),
  },

  early: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Sair cedo com return', en: 'Leaving early with return' },
    body: {
      pt: h`<p>Em vez de meter o código todo dentro de um <code>if</code>, trata primeiro os casos que não interessam e sai logo:</p>
<pre>/* em vez de */                 /* escreve */
if (s)                          if (!s)
{                                   return (0);
	if (s[0])                   if (!s[0])
	{                               return (0);
		...                     ...
	}
}</pre>
<p>O código principal fica sem indentação a mais e cada caso especial fica à vista. Uma função pode também devolver se correu bem (1 ou 0) e entregar o resultado por um ponteiro, como abaixo.</p>`,
      en: h`<p>Instead of putting all the code inside an <code>if</code>, handle the uninteresting cases first and leave at once:</p>
<pre>/* instead of */                /* write */
if (s)                          if (!s)
{                                   return (0);
	if (s[0])                   if (!s[0])
	{                               return (0);
		...                     ...
	}
}</pre>
<p>The main code has no extra indentation and each special case is in plain sight. A function can also return whether it worked (1 or 0) and hand back the result through a pointer, as below.</p>`,
    },
    task: {
      pt: h`Escreve <code>safe_div</code>: se <code>b</code> for 0, devolve 0 e não mexe em <code>*res</code>; senão guarda <code>a / b</code> em <code>*res</code> e devolve 1.`,
      en: h`Write <code>safe_div</code>: if <code>b</code> is 0, return 0 and leave <code>*res</code> alone; otherwise store <code>a / b</code> in <code>*res</code> and return 1.`,
    },
    kind: 'function',
    starter: fn('int\tsafe_div(int a, int b, int *res)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tsafe_div(int a, int b, int *res);
${NBR}int\tmain(int argc, char **argv)
{
\tint\tr;

\t(void)argc;
\tr = 0;
\tif (safe_div(atoi(argv[1]), atoi(argv[2]), &r))
\t{
\t\twrite(1, "1 ", 2);
\t\tput_nbr_t(r);
\t}
\telse
\t\twrite(1, "0", 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['7', '2'], ['5', '0'], ['-9', '2'], ['0', '3']],
    ref: (a) => (Number(a[1]) === 0 ? '0\n' : `1 ${Math.trunc(Number(a[0]) / Number(a[1]))}\n`),
    solution: fn('int\tsafe_div(int a, int b, int *res)', `\tif (b == 0)
\t\treturn (0);
\t*res = a / b;
\treturn (1);
`),
  },

  helpers: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: 'Funções pequenas para os if', en: 'Small functions for your ifs' },
    body: {
      pt: h`<p>Um <code>if</code> com muitas condições lê-se mal e copia-se com erros. Põe cada pergunta numa função de uma linha:</p>
<pre>int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

int	is_lower(char c)
{
	return (c &gt;= 'a' &amp;&amp; c &lt;= 'z');
}
...
if (is_blank(s[i - 1]) &amp;&amp; is_lower(s[i]))</pre>
<p>No exame podes ter as funções que quiseres no ficheiro, desde que só uses as funções da biblioteca permitidas.</p>`,
      en: h`<p>An <code>if</code> with lots of conditions reads badly and gets copied with mistakes. Put each question in a one-line function:</p>
<pre>int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

int	is_lower(char c)
{
	return (c &gt;= 'a' &amp;&amp; c &lt;= 'z');
}
...
if (is_blank(s[i - 1]) &amp;&amp; is_lower(s[i]))</pre>
<p>At the exam you can have as many functions as you like in the file, as long as you only use the allowed library functions.</p>`,
    },
    task: {
      pt: h`Escreve <code>is_alnum</code>: devolve 1 se <code>c</code> for uma letra (maiúscula ou minúscula) ou um algarismo, e 0 se não. Uma só linha de <code>return</code> chega.`,
      en: h`Write <code>is_alnum</code>: return 1 if <code>c</code> is a letter (upper or lower case) or a digit, and 0 if not. A single <code>return</code> line is enough.`,
    },
    kind: 'function',
    starter: fn('int\tis_alnum(char c)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tis_alnum(char c);
int\tmain(int argc, char **argv)
{
\tint\ti;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t\twrite(1, is_alnum(argv[1][i++]) ? "1" : "0", 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['a1-Z9 _'], ['xyz'], ['@[`{/:'], ['']],
    ref: (a) => `${[...a[0]].map((c) => (isAlnum(c) ? '1' : '0')).join('')}\n`,
    solution: fn('int\tis_alnum(char c)', `\treturn ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')
\t\t|| (c >= '0' && c <= '9'));
`),
  },

  demorgan: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Negar uma condição (De Morgan)', en: 'Negating a condition (De Morgan)' },
    body: {
      pt: h`<p>Para negar uma condição com <code>&amp;&amp;</code> ou <code>||</code>, negas cada parte <b>e</b> trocas o operador:</p>
<pre>!(a || b)   é o mesmo que   !a &amp;&amp; !b
!(a &amp;&amp; b)   é o mesmo que   !a || !b</pre>
<p>«Não é espaço nem tab»: <code>!(c == ' ' || c == '\t')</code> = <code>c != ' ' &amp;&amp; c != '\t'</code>. Um erro clássico é escrever <code>c != ' ' || c != '\t'</code>, que é <b>sempre</b> verdade (nenhum carácter é os dois ao mesmo tempo).</p>`,
      en: h`<p>To negate a condition with <code>&amp;&amp;</code> or <code>||</code>, negate each part <b>and</b> swap the operator:</p>
<pre>!(a || b)   is the same as   !a &amp;&amp; !b
!(a &amp;&amp; b)   is the same as   !a || !b</pre>
<p>"Neither a space nor a tab": <code>!(c == ' ' || c == '\t')</code> = <code>c != ' ' &amp;&amp; c != '\t'</code>. A classic mistake is writing <code>c != ' ' || c != '\t'</code>, which is <b>always</b> true (no character is both at once).</p>`,
    },
    task: {
      pt: h`Escreve <code>count_symbols</code>: devolve quantos caracteres de <code>s</code> não são letras, nem algarismos, nem espaços ou tabs.`,
      en: h`Write <code>count_symbols</code>: return how many characters of <code>s</code> are neither letters, nor digits, nor spaces or tabs.`,
    },
    kind: 'function',
    starter: fn('int\tcount_symbols(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tcount_symbols(char *s);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(count_symbols(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello, world!'], ['a+b=c'], [''], ['...'], ['\t x']],
    ref: (a) => `${[...a[0]].filter((c) => !(isAlnum(c) || isBlank(c))).length}\n`,
    solution: fn('int\tcount_symbols(char *s)', `\tint\tn;

\tn = 0;
\twhile (*s)
\t{
\t\tif (!((*s >= 'a' && *s <= 'z') || (*s >= 'A' && *s <= 'Z')
\t\t\t\t|| (*s >= '0' && *s <= '9') || *s == ' ' || *s == '\\t'))
\t\t\tn++;
\t\ts++;
\t}
\treturn (n);
`),
  },

  elseif: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'if seguidos ou else if?', en: 'Separate ifs or else if?' },
    body: {
      pt: h`<p>Dois <code>if</code> seguidos são testados <b>os dois</b>; com <code>else if</code>, o segundo só é testado se o primeiro falhar. Quando o primeiro muda a variável, faz toda a diferença:</p>
<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
	c = c - 32;          /* 'a' passa a 'A'… */
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
	c = c + 32;          /* …e volta a 'a'! */</pre>
<p>Com <code>else if</code> só um dos caminhos corre. Usa <code>else if</code> sempre que os casos se excluem uns aos outros.</p>`,
      en: h`<p>Two <code>if</code>s in a row are <b>both</b> tested; with <code>else if</code>, the second one is only tested if the first fails. When the first one changes the variable, it makes all the difference:</p>
<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
	c = c - 32;          /* 'a' becomes 'A'… */
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
	c = c + 32;          /* …and goes back to 'a'! */</pre>
<p>With <code>else if</code> only one path runs. Use <code>else if</code> whenever the cases exclude each other.</p>`,
    },
    task: {
      pt: h`Escreve <code>swap_case</code>: minúsculas passam a maiúsculas e maiúsculas a minúsculas; o resto fica igual.`,
      en: h`Write <code>swap_case</code>: lower case becomes upper case and upper case becomes lower case; everything else stays the same.`,
    },
    kind: 'function',
    starter: fn('char\tswap_case(char c)', '\t\n\treturn (c);\n'),
    testMain: `#include <unistd.h>
char\tswap_case(char c);
int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tchar\tc;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tc = swap_case(argv[1][i++]);
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['Hello World'], ['aBc 42'], ['']],
    ref: (a) => `${[...a[0]].map((c) => (/[a-z]/.test(c) ? c.toUpperCase() : /[A-Z]/.test(c) ? c.toLowerCase() : c)).join('')}\n`,
    solution: fn('char\tswap_case(char c)', `\tif (c >= 'a' && c <= 'z')
\t\tc = c - 32;
\telse if (c >= 'A' && c <= 'Z')
\t\tc = c + 32;
\treturn (c);
`),
  },

  flag: {
    optional: true,
    rate: [3, 'logic'],
    title: { pt: 'Uma variável que lembra o que veio antes', en: 'A variable that remembers what came before' },
    body: {
      pt: h`<p>Às vezes a decisão depende do carácter <b>anterior</b>. Uma variável de estado (uma <i>flag</i>, 0 ou 1) guarda isso enquanto percorres a string:</p>
<pre>in_blank = 0;
while (s[i])
{
	if (is_blank(s[i]))
		in_blank = 1;          /* só lembra */
	else
	{
		if (in_blank)
			write(1, " ", 1);  /* um espaço por grupo */
		in_blank = 0;
		write(1, &amp;s[i], 1);
	}
	i++;
}</pre>
<p>É outra forma de fazer o <code>epur_str</code>: o espaço só sai quando aparece a palavra seguinte.</p>`,
      en: h`<p>Sometimes the decision depends on the <b>previous</b> character. A state variable (a <i>flag</i>, 0 or 1) keeps it while you walk the string:</p>
<pre>in_blank = 0;
while (s[i])
{
	if (is_blank(s[i]))
		in_blank = 1;          /* just remember */
	else
	{
		if (in_blank)
			write(1, " ", 1);  /* one space per group */
		in_blank = 0;
		write(1, &amp;s[i], 1);
	}
	i++;
}</pre>
<p>It's another way to do <code>epur_str</code>: the space only comes out when the next word shows up.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, escreve-o trocando cada grupo de espaços e tabs por um só <code>_</code> (também no início e no fim): <code>"  a  b "</code> → <code>_a_b_</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, write it with each group of spaces and tabs replaced by a single <code>_</code> (at the start and end too): <code>"  a  b "</code> → <code>_a_b_</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  a  b '], ['abc'], ['a\t \tb'], [''], ['   '], []],
    ref: (a) => `${a.length === 1 ? a[0].replace(/[ \t]+/g, '_') : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\ti;
\tint\tin_blank;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\tin_blank = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\t{
\t\t\t\tif (!in_blank)
\t\t\t\t\twrite(1, "_", 1);
\t\t\t\tin_blank = 1;
\t\t\t}
\t\t\telse
\t\t\t{
\t\t\t\tin_blank = 0;
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  o_tricks: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Truques que vais ver (e quando evitar)', en: 'Tricks you will see (and when to avoid them)' },
    body: {
      pt: h`<p>Há atalhos que aparecem muito em soluções. É bom reconhecê-los, mesmo que prefiras não os usar:</p>
<ul>
<li><code>write(1, &amp;s[i++], 1);</code>: escreve e avança numa linha. Cuidado para não usares <code>i</code> outra vez na mesma linha.</li>
<li><code>while (*s) write(1, s++, 1);</code>: percorrer com o próprio ponteiro, sem índice.</li>
<li><code>cond ? a : b</code> (o operador ternário): escolhe um de dois valores. Ex.: <code>write(1, n &lt; 0 ? "-" : "+", 1)</code>. Bom para coisas curtas; com vários encadeados fica ilegível.</li>
<li><code>return (write(1, "\n", 1), 0);</code>: o operador vírgula corre os dois e devolve o último. Funciona, mas confunde; prefere duas linhas.</li>
<li><code>if ((p = malloc(n)) == NULL)</code>: atribuir dentro da condição. Os parênteses à volta de <code>p = malloc(n)</code> são obrigatórios.</li>
<li><code>i = -1; while (++i &lt; n)</code>: começar em -1 para poupar uma linha de <code>i++</code>.</li>
</ul>
<p>No exame só conta a saída: escreve da forma que conseguires ler e corrigir depressa.</p>`,
      en: h`<p>Some shortcuts show up a lot in solutions. It's good to recognise them, even if you'd rather not use them:</p>
<ul>
<li><code>write(1, &amp;s[i++], 1);</code>: writes and moves on in one line. Be careful not to use <code>i</code> again on the same line.</li>
<li><code>while (*s) write(1, s++, 1);</code>: walking with the pointer itself, no index.</li>
<li><code>cond ? a : b</code> (the ternary operator): picks one of two values. E.g. <code>write(1, n &lt; 0 ? "-" : "+", 1)</code>. Good for short things; several chained ones become unreadable.</li>
<li><code>return (write(1, "\n", 1), 0);</code>: the comma operator runs both and returns the last. It works, but it confuses; prefer two lines.</li>
<li><code>if ((p = malloc(n)) == NULL)</code>: assigning inside the condition. The parentheses around <code>p = malloc(n)</code> are required.</li>
<li><code>i = -1; while (++i &lt; n)</code>: starting at -1 to save an <code>i++</code> line.</li>
</ul>
<p>At the exam only the output counts: write in the way you can read and fix quickly.</p>`,
    },
  },

  cp_tricks: {
    optional: true,
    uses: ['argv', 'helpers', 'elseif'],
    rate: [2, 'logic'],
    title: { pt: 'Desafio extra: classificar caracteres', en: 'Extra challenge: classifying characters' },
    body: {
      pt: h`<p>Junta as funções pequenas para os <code>if</code> e uma cadeia de <code>else if</code>: cada carácter cai num só caso.</p>`,
      en: h`<p>It joins small functions for your <code>if</code>s and an <code>else if</code> chain: each character falls into exactly one case.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, troca cada letra por <code>a</code>, cada algarismo por <code>0</code>, cada espaço ou tab por <code>_</code> e o resto por <code>?</code>: <code>"Hi 42!"</code> → <code>aa_00?</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, replace each letter with <code>a</code>, each digit with <code>0</code>, each space or tab with <code>_</code> and everything else with <code>?</code>: <code>"Hi 42!"</code> → <code>aa_00?</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['Hi 42!'], [''], ['\t-'], [], ['a', 'b'], ['Zz9 @']],
    ref: (a) => `${a.length === 1 ? [...a[0]].map((c) => (/[A-Za-z]/.test(c) ? 'a' : /[0-9]/.test(c) ? '0' : isBlank(c) ? '_' : '?')).join('') : ''}\n`,
    solution: `#include <unistd.h>

int\tis_alpha(char c)
{
\treturn ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));
}

int\tis_digit(char c)
{
\treturn (c >= '0' && c <= '9');
}

int\tmain(int argc, char **argv)
{
\tint\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (is_alpha(argv[1][i]))
\t\t\t\twrite(1, "a", 1);
\t\t\telse if (is_digit(argv[1][i]))
\t\t\t\twrite(1, "0", 1);
\t\t\telse if (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\t\twrite(1, "_", 1);
\t\t\telse
\t\t\t\twrite(1, "?", 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },
};
