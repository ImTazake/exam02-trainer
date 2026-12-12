// The concepts trail (#trilha): small techniques taught in the order of the exam's
// exercises, each one with a mini-challenge checked in the browser.
//
// TRAIL lists, per level, the steps in order: a lesson id, or '#<exercise>' for a
// milestone ("now you can do <exercise>").
//
// A lesson has:
//   title / body / task: { pt, en } (HTML)
//   kind: 'function' (the person writes one function; testMain calls it) or 'program'
//   starter: the code the editor starts with
//   testMain: for 'function', a main that calls the function with the test's arguments
//   tests: argument lists; ref(args) gives the expected output for each
//   solution: a reference solution (tools/check-tests.mjs runs it against ref)
// Code in titles and text uses the Norm style (tabs, Allman braces).

import { h, NBR, PROGRAM, fn } from './helpers.js';
import { MORE } from './more.js';
import { TOOLS } from './tools.js';
import { TRICKS } from './tricks.js';
import { BUGS } from './bugs.js';
import { TRAPS } from './traps.js';
import { EXTRAS } from './extras.js';

const BASE = {
  // ---------------------------------------------------------------- level 1
  putchar: {
    rate: [1, 'logic'],
    title: { pt: 'Escrever um carácter', en: 'Writing one character' },
    body: {
      pt: h`<p>No exame só tens <code>write</code>. Para escrever um carácter:</p>
<pre>write(1, &amp;c, 1);</pre>
<ul><li><code>1</code>: a saída padrão (o ecrã);</li><li><code>&amp;c</code>: o endereço do carácter;</li><li><code>1</code>: quantos bytes escrever.</li></ul>
<p>Para um carácter fixo, uma string também serve: <code>write(1, "\n", 1);</code></p>`,
      en: h`<p>At the exam you only have <code>write</code>. To write one character:</p>
<pre>write(1, &amp;c, 1);</pre>
<ul><li><code>1</code>: standard output (the screen);</li><li><code>&amp;c</code>: the address of the character;</li><li><code>1</code>: how many bytes to write.</li></ul>
<p>For a fixed character a string works too: <code>write(1, "\n", 1);</code></p>`,
    },
    task: {
      pt: h`Escreve <code>ft_putchar</code>, que mostra o carácter <code>c</code>. O teste chama-a para cada letra de uma palavra.`,
      en: h`Write <code>ft_putchar</code>, which prints the character <code>c</code>. The test calls it for each letter of a word.`,
    },
    kind: 'function',
    starter: fn('void\tft_putchar(char c)'),
    testMain: `#include <unistd.h>
void\tft_putchar(char c);
int\tmain(int argc, char **argv)
{
\tint\ti = 0;
\tif (argc > 1)
\t\twhile (argv[1][i])
\t\t\tft_putchar(argv[1][i++]);
\tft_putchar('\\n');
\treturn (0);
}
`,
    tests: [['a'], ['42'], ['Hello, World!'], ['']],
    ref: (a) => `${a[0]}\n`,
    solution: fn('void\tft_putchar(char c)', '\twrite(1, &c, 1);\n'),
  },

  argv: {
    rate: [1, 'logic'],
    title: { pt: 'Ler os argumentos', en: 'Reading the arguments' },
    body: {
      pt: h`<p><code>argc</code> conta os argumentos <b>com</b> o nome do programa; <code>argv[1]</code> é o primeiro argumento a sério.</p>
<pre>./a.out "ola"     argc == 2, argv[1] == "ola"
./a.out           argc == 1
./a.out "a" "b"   argc == 3</pre>
<p>Quase todos os programas do exame começam por <code>if (argc == 2)</code> e escrevem o <code>\n</code> fora do <code>if</code>, para sair sempre.</p>`,
      en: h`<p><code>argc</code> counts the arguments <b>including</b> the program name; <code>argv[1]</code> is the first real argument.</p>
<pre>./a.out "hi"      argc == 2, argv[1] == "hi"
./a.out           argc == 1
./a.out "a" "b"   argc == 3</pre>
<p>Almost every exam program starts with <code>if (argc == 2)</code> and writes the <code>\n</code> outside the <code>if</code>, so it is always printed.</p>`,
    },
    task: {
      pt: h`Se houver exatamente 1 argumento, escreve o seu <b>primeiro carácter</b> (se tiver algum). Termina sempre com <code>\n</code>.`,
      en: h`If there is exactly 1 argument, write its <b>first character</b> (if it has one). Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [[], ['hello'], ['a', 'b'], [''], ['42 Lisboa']],
    ref: (a) => `${a.length === 1 && a[0] ? a[0][0] : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tif (argc == 2 && argv[1][0])
\t\twrite(1, &argv[1][0], 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  walk: {
    rate: [1, 'logic'],
    title: { pt: 'Percorrer uma string', en: 'Walking through a string' },
    body: {
      pt: h`<p>Uma string acaba no carácter <code>'\0'</code> (vale 0, por isso conta como falso). Para passar por todos os caracteres:</p>
<pre>i = 0;
while (s[i])
{
	/* aqui usas s[i] */
	i++;
}</pre>
<p>No fim do ciclo, <code>i</code> é o comprimento da string.</p>`,
      en: h`<p>A string ends at the <code>'\0'</code> character (its value is 0, so it counts as false). To go through every character:</p>
<pre>i = 0;
while (s[i])
{
	/* use s[i] here */
	i++;
}</pre>
<p>After the loop, <code>i</code> is the length of the string.</p>`,
    },
    task: {
      pt: h`Escreve <code>count_char</code>, que devolve quantas vezes o carácter <code>c</code> aparece em <code>s</code>.`,
      en: h`Write <code>count_char</code>, which returns how many times the character <code>c</code> appears in <code>s</code>.`,
    },
    kind: 'function',
    starter: fn('int\tcount_char(char *s, char c)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tcount_char(char *s, char c);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(count_char(argv[1], argv[2][0]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['banana', 'a'], ['hello', 'z'], ['', 'a'], ['aaaa', 'a'], ['42 Lisboa', ' ']],
    ref: (a) => `${[...a[0]].filter((c) => c === a[1][0]).length}\n`,
    solution: fn('int\tcount_char(char *s, char c)', `\tint\ti;
\tint\tn;

\ti = 0;
\tn = 0;
\twhile (s[i])
\t{
\t\tif (s[i] == c)
\t\t\tn++;
\t\ti++;
\t}
\treturn (n);
`),
  },

  skip: {
    rate: [1, 'logic'],
    title: { pt: 'Saltar espaços e tabs', en: 'Skipping spaces and tabs' },
    body: {
      pt: h`<p>Muitos enunciados dizem «separado por espaços ou tabs». Para avançar por cima deles:</p>
<pre>while (s[i] == ' ' || s[i] == '\t')
	i++;</pre>
<p>Não precisas de testar o <code>'\0'</code>: ele não é espaço nem tab, por isso o ciclo pára lá sozinho.</p>
<p>Para devolver a string a partir dali: <code>return (&amp;s[i]);</code> (ou <code>s + i</code>).</p>`,
      en: h`<p>Many subjects say "separated by spaces or tabs". To move past them:</p>
<pre>while (s[i] == ' ' || s[i] == '\t')
	i++;</pre>
<p>You don't need to test for <code>'\0'</code>: it is neither a space nor a tab, so the loop stops there on its own.</p>
<p>To return the string from that point: <code>return (&amp;s[i]);</code> (or <code>s + i</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>skip_blanks</code>, que devolve um ponteiro para o primeiro carácter de <code>s</code> que não é espaço nem tab. O teste mostra o resultado entre <code>[ ]</code>.`,
      en: h`Write <code>skip_blanks</code>, which returns a pointer to the first character of <code>s</code> that is not a space or a tab. The test prints the result between <code>[ ]</code>.`,
    },
    kind: 'function',
    starter: fn('char\t*skip_blanks(char *s)', '\t\n\treturn (s);\n'),
    testMain: `#include <unistd.h>
char\t*skip_blanks(char *s);
int\tmain(int argc, char **argv)
{
\tchar\t*r;

\t(void)argc;
\tr = skip_blanks(argv[1]);
\twrite(1, "[", 1);
\twhile (*r)
\t\twrite(1, r++, 1);
\twrite(1, "]\\n", 2);
\treturn (0);
}
`,
    tests: [['   hello'], ['\t  x y'], ['abc'], ['   '], ['']],
    ref: (a) => `[${a[0].replace(/^[ \t]+/, '')}]\n`,
    solution: fn('char\t*skip_blanks(char *s)', `\tint\ti;

\ti = 0;
\twhile (s[i] == ' ' || s[i] == '\\t')
\t\ti++;
\treturn (&s[i]);
`),
  },

  word: {
    rate: [2, 'logic'],
    title: { pt: 'Escrever uma palavra', en: 'Writing one word' },
    body: {
      pt: h`<p>Uma palavra acaba num espaço, num tab ou no fim da string. Juntas as três condições com <code>&amp;&amp;</code>:</p>
<pre>while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
{
	write(1, &amp;s[i], 1);
	i++;
}</pre>
<p>Com «saltar espaços» antes, tens o essencial do <code>first_word</code>.</p>`,
      en: h`<p>A word ends at a space, a tab or the end of the string. Join the three conditions with <code>&amp;&amp;</code>:</p>
<pre>while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
{
	write(1, &amp;s[i], 1);
	i++;
}</pre>
<p>With "skipping spaces" before it, you have the core of <code>first_word</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_word</code>, que escreve os caracteres de <code>s</code> até ao primeiro espaço, tab ou fim da string.`,
      en: h`Write <code>put_word</code>, which writes the characters of <code>s</code> up to the first space, tab or end of the string.`,
    },
    kind: 'function',
    starter: fn('void\tput_word(char *s)'),
    testMain: `#include <unistd.h>
void\tput_word(char *s);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_word(argv[1]);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world'], ['abc'], ['x\ty'], [''], ['  lead']],
    ref: (a) => `${a[0].match(/^[^ \t]*/)[0]}\n`,
    solution: fn('void\tput_word(char *s)', `\tint\ti;

\ti = 0;
\twhile (s[i] && s[i] != ' ' && s[i] != '\\t')
\t{
\t\twrite(1, &s[i], 1);
\t\ti++;
\t}
`),
  },

  putnbr: {
    rate: [3, 'both'],
    title: { pt: 'Escrever um número', en: 'Writing a number' },
    body: {
      pt: h`<p><code>write</code> escreve bytes, não números: <code>write(1, &amp;n, 1)</code> não escreve «42». Escreves um algarismo de cada vez, do primeiro ao último. A recursão trata da ordem:</p>
<pre>void	put_nbr(int n)
{
	char	c;

	if (n >= 10)
		put_nbr(n / 10);  /* primeiro os da esquerda */
	c = n % 10 + '0';    /* depois o último */
	write(1, &amp;c, 1);
}</pre>
<p><code>n % 10</code> é o último algarismo e <code>+ '0'</code> transforma 7 em <code>'7'</code>.</p>`,
      en: h`<p><code>write</code> writes bytes, not numbers: <code>write(1, &amp;n, 1)</code> does not print "42". You write one digit at a time, first to last. Recursion handles the order:</p>
<pre>void	put_nbr(int n)
{
	char	c;

	if (n >= 10)
		put_nbr(n / 10);  /* the left digits first */
	c = n % 10 + '0';    /* then the last one */
	write(1, &amp;c, 1);
}</pre>
<p><code>n % 10</code> is the last digit and <code>+ '0'</code> turns 7 into <code>'7'</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_nbr</code> para números de 0 até <code>2147483647</code> (sem negativos).`,
      en: h`Write <code>put_nbr</code> for numbers from 0 to <code>2147483647</code> (no negatives).`,
    },
    kind: 'function',
    starter: fn('void\tput_nbr(int n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_nbr(int n);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr(atoi(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0'], ['7'], ['42'], ['100'], ['2147483647']],
    ref: (a) => `${Number(a[0])}\n`,
    solution: fn('void\tput_nbr(int n)', `\tchar\tc;

\tif (n >= 10)
\t\tput_nbr(n / 10);
\tc = n % 10 + '0';
\twrite(1, &c, 1);
`),
  },

  modulo: {
    rate: [2, 'math'],
    title: { pt: 'Múltiplos com %', en: 'Multiples with %' },
    body: {
      pt: h`<p><code>a % b</code> é o resto da divisão. Se for 0, <code>a</code> é múltiplo de <code>b</code>:</p>
<pre>if (n % 3 == 0)   /* 3, 6, 9, 12 … */</pre>
<p>Cuidado com a ordem dos testes: 15 é múltiplo de 3 <b>e</b> de 5. Se testares o 3 primeiro, nunca chegas ao caso dos dois. Testa o caso mais específico primeiro (<code>n % 15 == 0</code>).</p>`,
      en: h`<p><code>a % b</code> is the remainder of the division. If it is 0, <code>a</code> is a multiple of <code>b</code>:</p>
<pre>if (n % 3 == 0)   /* 3, 6, 9, 12 … */</pre>
<p>Mind the order of the tests: 15 is a multiple of 3 <b>and</b> 5. If you test 3 first, you never reach the "both" case. Test the most specific case first (<code>n % 15 == 0</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>kind</code>: devolve <code>3</code> se <code>n</code> for múltiplo de 3 e de 5, <code>1</code> se só de 3, <code>2</code> se só de 5, e <code>0</code> nos outros casos.`,
      en: h`Write <code>kind</code>: return <code>3</code> if <code>n</code> is a multiple of both 3 and 5, <code>1</code> if only of 3, <code>2</code> if only of 5, and <code>0</code> otherwise.`,
    },
    kind: 'function',
    starter: fn('int\tkind(int n)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tkind(int n);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t{
\t\tput_nbr_t(kind(atoi(argv[i++])));
\t\twrite(1, "\\n", 1);
\t}
\treturn (0);
}
`,
    tests: [['3', '5', '15', '7'], ['30', '9', '10', '1'], ['45']],
    ref: (a) => a.map((x) => `${x % 15 === 0 ? 3 : x % 3 === 0 ? 1 : x % 5 === 0 ? 2 : 0}\n`).join(''),
    solution: fn('int\tkind(int n)', `\tif (n % 15 == 0)
\t\treturn (3);
\tif (n % 3 == 0)
\t\treturn (1);
\tif (n % 5 == 0)
\t\treturn (2);
\treturn (0);
`),
  },

  copy: {
    rate: [2, 'logic'],
    title: { pt: 'Copiar e fechar com \\0', en: 'Copying and ending with \\0' },
    body: {
      pt: h`<p>Para copiar uma string para outra, copias carácter a carácter e no fim pões o <code>'\0'</code>. É o passo que mais se esquece:</p>
<pre>i = 0;
while (src[i])
{
	dst[i] = src[i];
	i++;
}
dst[i] = '\0';   /* sem isto, dst não acaba */</pre>`,
      en: h`<p>To copy one string into another, copy character by character and put the <code>'\0'</code> at the end. It is the step most often forgotten:</p>
<pre>i = 0;
while (src[i])
{
	dst[i] = src[i];
	i++;
}
dst[i] = '\0';   /* without it, dst never ends */</pre>`,
    },
    task: {
      pt: h`Escreve <code>copy_until</code>: copia <code>src</code> para <code>dst</code> até encontrar o carácter <code>stop</code> (ou o fim) e fecha <code>dst</code> com <code>'\0'</code>.`,
      en: h`Write <code>copy_until</code>: copy <code>src</code> into <code>dst</code> until the character <code>stop</code> (or the end) and close <code>dst</code> with <code>'\0'</code>.`,
    },
    kind: 'function',
    starter: fn('void\tcopy_until(char *dst, char *src, char stop)'),
    testMain: `#include <unistd.h>
void\tcopy_until(char *dst, char *src, char stop);
int\tmain(int argc, char **argv)
{
\tchar\tbuf[256];
\tint\t\ti;

\t(void)argc;
\ti = 0;
\twhile (i < 256)
\t\tbuf[i++] = 'X';
\tcopy_until(buf, argv[1], argv[2][0]);
\ti = 0;
\twhile (i < 255 && buf[i])
\t\twrite(1, &buf[i++], 1);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello world', ' '], ['abc', 'z'], ['a-b-c', '-'], ['', 'x']],
    ref: (a) => `${a[0].split(a[1][0])[0]}\n`,
    solution: fn('void\tcopy_until(char *dst, char *src, char stop)', `\tint\ti;

\ti = 0;
\twhile (src[i] && src[i] != stop)
\t{
\t\tdst[i] = src[i];
\t\ti++;
\t}
\tdst[i] = '\\0';
`),
  },

  pointer: {
    rate: [2, 'logic'],
    title: { pt: 'Mudar uma variável por ponteiro', en: 'Changing a variable through a pointer' },
    body: {
      pt: h`<p>Uma função recebe cópias dos valores. Para mudar a variável de quem a chamou, recebe o <b>endereço</b> e escreve em <code>*n</code>:</p>
<pre>void	set_zero(int *n)
{
	*n = 0;
}
...
set_zero(&amp;x);   /* agora x vale 0 */</pre>
<p>Armadilha: <code>*n++</code> avança o ponteiro. Para somar 1 ao valor escreve <code>(*n)++</code> ou <code>*n = *n + 1</code>.</p>`,
      en: h`<p>A function gets copies of the values. To change the caller's variable, it takes the <b>address</b> and writes to <code>*n</code>:</p>
<pre>void	set_zero(int *n)
{
	*n = 0;
}
...
set_zero(&amp;x);   /* now x is 0 */</pre>
<p>Trap: <code>*n++</code> moves the pointer. To add 1 to the value write <code>(*n)++</code> or <code>*n = *n + 1</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>add_one</code>, que soma 1 à variável apontada por <code>n</code>. O teste chama-a duas vezes.`,
      en: h`Write <code>add_one</code>, which adds 1 to the variable <code>n</code> points to. The test calls it twice.`,
    },
    kind: 'function',
    starter: fn('void\tadd_one(int *n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tadd_one(int *n);
${NBR}int\tmain(int argc, char **argv)
{
\tint\tx;

\t(void)argc;
\tx = atoi(argv[1]);
\tadd_one(&x);
\tadd_one(&x);
\tput_nbr_t(x);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0'], ['40'], ['-5']],
    ref: (a) => `${Number(a[0]) + 2}\n`,
    solution: fn('void\tadd_one(int *n)', '\t(*n)++;\n'),
  },

  ascii: {
    rate: [2, 'math'],
    title: { pt: 'Letras são números', en: 'Letters are numbers' },
    body: {
      pt: h`<p>Cada carácter é um número (o seu código ASCII), e as letras estão seguidas: <code>'a'</code> = 97, <code>'b'</code> = 98 … <code>'z'</code> = 122. Por isso podes fazer contas com elas:</p>
<pre>c - 'a'       /* 0 para 'a', 1 para 'b', … 25 para 'z' */
c &gt;= 'a' &amp;&amp; c &lt;= 'z'   /* é minúscula? */</pre>
<p>Não precisas de saber os números de cor: escreve sempre <code>'a'</code>, nunca 97.</p>`,
      en: h`<p>Every character is a number (its ASCII code), and the letters are in a row: <code>'a'</code> = 97, <code>'b'</code> = 98 … <code>'z'</code> = 122. So you can do arithmetic with them:</p>
<pre>c - 'a'       /* 0 for 'a', 1 for 'b', … 25 for 'z' */
c &gt;= 'a' &amp;&amp; c &lt;= 'z'   /* lower case? */</pre>
<p>No need to remember the numbers: always write <code>'a'</code>, never 97.</p>`,
    },
    task: {
      pt: h`Escreve <code>letter_index</code>: devolve a posição da letra no alfabeto (1 para <code>a</code> ou <code>A</code>, 26 para <code>z</code> ou <code>Z</code>) e 0 se não for letra.`,
      en: h`Write <code>letter_index</code>: return the letter's position in the alphabet (1 for <code>a</code> or <code>A</code>, 26 for <code>z</code> or <code>Z</code>) and 0 if it is not a letter.`,
    },
    kind: 'function',
    starter: fn('int\tletter_index(char c)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tletter_index(char c);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ti;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(letter_index(argv[1][i++]));
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['abz'], ['ABZ'], ['a1 Z'], ['']],
    ref: (a) => `${[...a[0]].map((c) => (/[a-z]/.test(c) ? c.charCodeAt(0) - 96 : /[A-Z]/.test(c) ? c.charCodeAt(0) - 64 : 0)).join(' ')}\n`,
    solution: fn('int\tletter_index(char c)', `\tif (c >= 'a' && c <= 'z')
\t\treturn (c - 'a' + 1);
\tif (c >= 'A' && c <= 'Z')
\t\treturn (c - 'A' + 1);
\treturn (0);
`),
  },

  backwards: {
    rate: [2, 'logic'],
    title: { pt: 'Percorrer de trás para a frente', en: 'Walking backwards' },
    body: {
      pt: h`<p>Para ir do fim para o início, primeiro encontras o fim (o comprimento) e depois andas para trás:</p>
<pre>len = 0;
while (s[len])
	len++;
i = len - 1;        /* o último carácter */
while (i &gt;= 0)
{
	write(1, &amp;s[i], 1);
	i--;
}</pre>
<p>Usa <code>int</code> para o índice: com uma string vazia, <code>i</code> começa em -1 e o ciclo nem arranca.</p>`,
      en: h`<p>To go from the end to the start, first find the end (the length), then walk back:</p>
<pre>len = 0;
while (s[len])
	len++;
i = len - 1;        /* the last character */
while (i &gt;= 0)
{
	write(1, &amp;s[i], 1);
	i--;
}</pre>
<p>Use an <code>int</code> for the index: with an empty string, <code>i</code> starts at -1 and the loop never runs.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_end</code>, que escreve os últimos <code>n</code> caracteres de <code>s</code>, pela ordem normal (a string toda, se for mais curta).`,
      en: h`Write <code>put_end</code>, which writes the last <code>n</code> characters of <code>s</code>, in normal order (the whole string if it is shorter).`,
    },
    kind: 'function',
    starter: fn('void\tput_end(char *s, int n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_end(char *s, int n);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_end(argv[1], atoi(argv[2]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello', '3'], ['abc', '10'], ['abc', '0'], ['', '2'], ['42 Lisboa', '6']],
    ref: (a) => `${Number(a[1]) >= a[0].length ? a[0] : a[0].slice(a[0].length - Number(a[1]))}\n`,
    solution: fn('void\tput_end(char *s, int n)', `\tint\tlen;
\tint\ti;

\tlen = 0;
\twhile (s[len])
\t\tlen++;
\ti = len - n;
\tif (i < 0)
\t\ti = 0;
\twhile (s[i])
\t\twrite(1, &s[i++], 1);
`),
  },

  wrap: {
    rate: [3, 'math'],
    title: { pt: 'Andar no alfabeto com volta', en: 'Moving in the alphabet with wrap-around' },
    body: {
      pt: h`<p>Para avançar <code>n</code> letras e voltar ao <code>a</code> depois do <code>z</code>, passas a letra para 0–25, somas, usas <code>% 26</code> e voltas a letra:</p>
<pre>c = (c - 'a' + n) % 26 + 'a';</pre>
<p><code>'y'</code> + 3: (24 + 3) % 26 = 1, que é <code>'b'</code>. Para maiúsculas é igual com <code>'A'</code>.</p>`,
      en: h`<p>To move <code>n</code> letters forward and go back to <code>a</code> after <code>z</code>, turn the letter into 0–25, add, use <code>% 26</code> and turn it back into a letter:</p>
<pre>c = (c - 'a' + n) % 26 + 'a';</pre>
<p><code>'y'</code> + 3: (24 + 3) % 26 = 1, which is <code>'b'</code>. Upper case works the same with <code>'A'</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>shift_lower</code>: se <code>c</code> for minúscula, avança-a <code>n</code> letras (0 a 25) com volta; qualquer outro carácter fica igual.`,
      en: h`Write <code>shift_lower</code>: if <code>c</code> is lower case, move it <code>n</code> letters forward (0 to 25) with wrap-around; any other character stays the same.`,
    },
    kind: 'function',
    starter: fn('char\tshift_lower(char c, int n)', '\t\n\treturn (c);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\tshift_lower(char c, int n);
int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tchar\tc;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tc = shift_lower(argv[1][i++], atoi(argv[2]));
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['abc', '1'], ['xyz', '3'], ['hello world', '13'], ['A-z!', '1']],
    ref: (a) => `${a[0].replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + Number(a[1])) % 26) + 97))}\n`,
    solution: fn('char\tshift_lower(char c, int n)', `\tif (c >= 'a' && c <= 'z')
\t\treturn ((c - 'a' + n) % 26 + 'a');
\treturn (c);
`),
  },

  onechar: {
    rate: [1, 'logic'],
    title: { pt: 'Um argumento com um só carácter', en: 'An argument with a single character' },
    body: {
      pt: h`<p>Alguns programas recebem caracteres como argumentos (<code>"a"</code>, <code>"b"</code>) e têm de recusar <code>"ab"</code>. Uma string tem exatamente um carácter quando o primeiro existe e o segundo é o fim:</p>
<pre>if (s[0] &amp;&amp; !s[1])</pre>
<p>A ordem importa: se <code>s</code> for vazia, <code>s[0]</code> é falso e o <code>&amp;&amp;</code> já não lê <code>s[1]</code>.</p>`,
      en: h`<p>Some programs take characters as arguments (<code>"a"</code>, <code>"b"</code>) and must refuse <code>"ab"</code>. A string has exactly one character when the first one exists and the second is the end:</p>
<pre>if (s[0] &amp;&amp; !s[1])</pre>
<p>Order matters: if <code>s</code> is empty, <code>s[0]</code> is false and <code>&amp;&amp;</code> never reads <code>s[1]</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>is_one_char</code>: devolve 1 se <code>s</code> tiver exatamente um carácter, e 0 caso contrário.`,
      en: h`Write <code>is_one_char</code>: return 1 if <code>s</code> has exactly one character, and 0 otherwise.`,
    },
    kind: 'function',
    starter: fn('int\tis_one_char(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tis_one_char(char *s);
int\tmain(int argc, char **argv)
{
\tint\ti;

\ti = 1;
\twhile (i < argc)
\t\twrite(1, is_one_char(argv[i++]) ? "1\\n" : "0\\n", 2);
\treturn (0);
}
`,
    tests: [['a', 'ab', ''], ['x'], ['  ']],
    ref: (a) => a.map((s) => (s.length === 1 ? '1\n' : '0\n')).join(''),
    solution: fn('int\tis_one_char(char *s)', '\treturn (s[0] && !s[1]);\n'),
  },

  case: {
    rate: [1, 'math'],
    title: { pt: 'Maiúsculas e minúsculas', en: 'Upper and lower case' },
    body: {
      pt: h`<p>Em ASCII, cada minúscula está 32 posições depois da sua maiúscula (<code>'a' - 'A'</code> é 32):</p>
<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
	c = c - 32;   /* ou c - ('a' - 'A') */</pre>
<p>Testa sempre se é letra antes de mudar: <code>'1' - 32</code> dá outro carácter qualquer.</p>`,
      en: h`<p>In ASCII, each lower-case letter is 32 places after its upper-case one (<code>'a' - 'A'</code> is 32):</p>
<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
	c = c - 32;   /* or c - ('a' - 'A') */</pre>
<p>Always check that it is a letter before changing it: <code>'1' - 32</code> gives some other character.</p>`,
    },
    task: {
      pt: h`Escreve <code>to_upper</code>: devolve a maiúscula de uma minúscula; qualquer outro carácter fica igual.`,
      en: h`Write <code>to_upper</code>: return the upper case of a lower-case letter; any other character stays the same.`,
    },
    kind: 'function',
    starter: fn('char\tto_upper(char c)', '\t\n\treturn (c);\n'),
    testMain: `#include <unistd.h>
char\tto_upper(char c);
int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tchar\tc;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tc = to_upper(argv[1][i++]);
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello'], ['Hello, World 42'], ['ABC'], ['']],
    ref: (a) => `${a[0].replace(/[a-z]/g, (c) => c.toUpperCase())}\n`,
    solution: fn('char\tto_upper(char c)', `\tif (c >= 'a' && c <= 'z')
\t\treturn (c - 32);
\treturn (c);
`),
  },

  // ---------------------------------------------------------------- level 2
  mirror: {
    rate: [2, 'math'],
    title: { pt: 'Espelhar uma sequência', en: 'Mirroring a sequence' },
    body: {
      pt: h`<p>Espelhar é ler a sequência ao contrário: o primeiro passa a último. Se <code>c - 'a'</code> é a distância ao início, o espelho fica à mesma distância do fim:</p>
<pre>c = 'z' - (c - 'a');   /* a ↔ z, b ↔ y, … */</pre>
<p>Funciona com qualquer sequência seguida: maiúsculas (<code>'Z' - (c - 'A')</code>) ou algarismos.</p>`,
      en: h`<p>Mirroring is reading the sequence backwards: the first becomes the last. If <code>c - 'a'</code> is the distance from the start, the mirror is at the same distance from the end:</p>
<pre>c = 'z' - (c - 'a');   /* a ↔ z, b ↔ y, … */</pre>
<p>It works with any sequence in a row: upper case (<code>'Z' - (c - 'A')</code>) or digits.</p>`,
    },
    task: {
      pt: h`Escreve <code>mirror_digit</code>: troca um algarismo pelo seu espelho (<code>0</code> ↔ <code>9</code>, <code>1</code> ↔ <code>8</code>, …); o resto fica igual.`,
      en: h`Write <code>mirror_digit</code>: swap a digit for its mirror (<code>0</code> ↔ <code>9</code>, <code>1</code> ↔ <code>8</code>, …); anything else stays the same.`,
    },
    kind: 'function',
    starter: fn('char\tmirror_digit(char c)', '\t\n\treturn (c);\n'),
    testMain: `#include <unistd.h>
char\tmirror_digit(char c);
int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tchar\tc;

\t(void)argc;
\ti = 0;
\twhile (argv[1][i])
\t{
\t\tc = mirror_digit(argv[1][i++]);
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0123456789'], ['a1b2'], ['42']],
    ref: (a) => `${a[0].replace(/[0-9]/g, (c) => String(9 - Number(c)))}\n`,
    solution: fn('char\tmirror_digit(char c)', `\tif (c >= '0' && c <= '9')
\t\treturn ('9' - (c - '0'));
\treturn (c);
`),
  },

  find: {
    rate: [2, 'logic'],
    title: { pt: 'Procurar um carácter', en: 'Looking for a character' },
    body: {
      pt: h`<p>Para saber se um carácter está numa string, percorres a string e devolves logo que o encontras. Se o ciclo acabar, não está lá:</p>
<pre>while (s[i])
{
	if (s[i] == c)
		return (1);
	i++;
}
return (0);</pre>
<p>Vais usar isto no <code>inter</code>, <code>union</code>, <code>ft_strcspn</code>, <code>ft_strspn</code> e <code>ft_strpbrk</code>.</p>`,
      en: h`<p>To know whether a character is in a string, walk the string and return as soon as you find it. If the loop ends, it isn't there:</p>
<pre>while (s[i])
{
	if (s[i] == c)
		return (1);
	i++;
}
return (0);</pre>
<p>You'll use this in <code>inter</code>, <code>union</code>, <code>ft_strcspn</code>, <code>ft_strspn</code> and <code>ft_strpbrk</code>.</p>`,
    },
    task: {
      pt: h`Escreve <code>has_char</code>: devolve 1 se <code>c</code> estiver em <code>s</code>, e 0 se não estiver.`,
      en: h`Write <code>has_char</code>: return 1 if <code>c</code> is in <code>s</code>, and 0 if it isn't.`,
    },
    kind: 'function',
    starter: fn('int\thas_char(char *s, char c)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\thas_char(char *s, char c);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\twrite(1, has_char(argv[1], argv[2][0]) ? "1\\n" : "0\\n", 2);
\treturn (0);
}
`,
    tests: [['hello', 'l'], ['hello', 'z'], ['', 'a'], ['abc', 'c']],
    ref: (a) => (a[0].includes(a[1][0]) ? '1\n' : '0\n'),
    solution: fn('int\thas_char(char *s, char c)', `\tint\ti;

\ti = 0;
\twhile (s[i])
\t{
\t\tif (s[i] == c)
\t\t\treturn (1);
\t\ti++;
\t}
\treturn (0);
`),
  },

  seen: {
    rate: [3, 'logic'],
    title: { pt: 'Tabela «seen»: não repetir', en: 'A "seen" table: no repeats' },
    body: {
      pt: h`<p>Para escrever cada carácter só uma vez, guardas uma marca por cada carácter possível: um array de 256 posições (uma por valor de <code>char</code>), todas a 0 no início.</p>
<pre>char	seen[256];

i = 0;
while (i &lt; 256)
	seen[i++] = 0;              /* 1. tudo a 0 */
...
if (!seen[(unsigned char)c])     /* 2. ainda não saiu? */
{
	write(1, &amp;c, 1);
	seen[(unsigned char)c] = 1; /* 3. marca */
}</pre>
<p>O <code>(unsigned char)</code> evita índices negativos com caracteres acentuados. Com «procurar um carácter» antes do <code>if</code>, já tens o <code>inter</code>.</p>`,
      en: h`<p>To write each character only once, keep a mark for every possible character: an array of 256 slots (one per <code>char</code> value), all 0 at the start.</p>
<pre>char	seen[256];

i = 0;
while (i &lt; 256)
	seen[i++] = 0;              /* 1. all 0 */
...
if (!seen[(unsigned char)c])     /* 2. not written yet? */
{
	write(1, &amp;c, 1);
	seen[(unsigned char)c] = 1; /* 3. mark it */
}</pre>
<p>The <code>(unsigned char)</code> avoids negative indexes with accented characters. With "looking for a character" before the <code>if</code>, you have <code>inter</code>.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, escreve os seus caracteres pela ordem, mas cada um só da <b>primeira</b> vez que aparece (<code>"abcab"</code> → <code>abc</code>). Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, write its characters in order, but each one only the <b>first</b> time it appears (<code>"abcab"</code> → <code>abc</code>). Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['abcab'], ['hello world'], ['aaaa'], [''], ['42424'], ['a', 'b']],
    ref: (a) => `${a.length === 1 ? [...new Set(a[0])].join('') : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tchar\tseen[256];
\tint\t\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (i < 256)
\t\t\tseen[i++] = 0;
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (!seen[(unsigned char)argv[1][i]])
\t\t\t{
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t\tseen[(unsigned char)argv[1][i]] = 1;
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  trim: {
    rate: [2, 'logic'],
    title: { pt: 'Ignorar os espaços do fim', en: 'Ignoring trailing spaces' },
    body: {
      pt: h`<p>Para encontrar o fim «útil» de uma string, vais ao fim e recuas enquanto houver espaços ou tabs:</p>
<pre>len = 0;
while (s[len])
	len++;
while (len &gt; 0 &amp;&amp; (s[len - 1] == ' ' || s[len - 1] == '\t'))
	len--;</pre>
<p>O <code>len &gt; 0</code> vem primeiro, para nunca leres <code>s[-1]</code> numa string só de espaços.</p>`,
      en: h`<p>To find the "useful" end of a string, go to the end and step back while there are spaces or tabs:</p>
<pre>len = 0;
while (s[len])
	len++;
while (len &gt; 0 &amp;&amp; (s[len - 1] == ' ' || s[len - 1] == '\t'))
	len--;</pre>
<p><code>len &gt; 0</code> comes first, so you never read <code>s[-1]</code> in a string of only spaces.</p>`,
    },
    task: {
      pt: h`Escreve <code>trim_end</code>: devolve o comprimento de <code>s</code> sem os espaços e tabs do fim.`,
      en: h`Write <code>trim_end</code>: return the length of <code>s</code> without the trailing spaces and tabs.`,
    },
    kind: 'function',
    starter: fn('int\ttrim_end(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\ttrim_end(char *s);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(trim_end(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello  '], ['  a b \t'], ['   '], [''], ['abc']],
    ref: (a) => `${a[0].replace(/[ \t]+$/, '').length}\n`,
    solution: fn('int\ttrim_end(char *s)', `\tint\tlen;

\tlen = 0;
\twhile (s[len])
\t\tlen++;
\twhile (len > 0 && (s[len - 1] == ' ' || s[len - 1] == '\\t'))
\t\tlen--;
\treturn (len);
`),
  },

  digits: {
    rate: [3, 'math'],
    title: { pt: 'De texto para número', en: 'From text to number' },
    body: {
      pt: h`<p>Para ler <code>"123"</code> como o número 123, juntas um algarismo de cada vez: multiplicas o que já tens por 10 e somas o novo.</p>
<pre>n = 0;
while (s[i] &gt;= '0' &amp;&amp; s[i] &lt;= '9')
{
	n = n * 10 + (s[i] - '0');
	i++;
}</pre>
<p>«123»: 0 → 1 → 12 → 123. No <code>ft_atoi</code> juntas antes «saltar espaços» e um sinal <code>-</code> ou <code>+</code>.</p>`,
      en: h`<p>To read <code>"123"</code> as the number 123, add one digit at a time: multiply what you have by 10 and add the new one.</p>
<pre>n = 0;
while (s[i] &gt;= '0' &amp;&amp; s[i] &lt;= '9')
{
	n = n * 10 + (s[i] - '0');
	i++;
}</pre>
<p>"123": 0 → 1 → 12 → 123. In <code>ft_atoi</code> you add "skipping spaces" and a <code>-</code> or <code>+</code> sign before it.</p>`,
    },
    task: {
      pt: h`Escreve <code>digits_value</code>: devolve o número formado pelos algarismos do início de <code>s</code> (0 se não começar por um algarismo).`,
      en: h`Write <code>digits_value</code>: return the number made by the digits at the start of <code>s</code> (0 if it doesn't start with a digit).`,
    },
    kind: 'function',
    starter: fn('int\tdigits_value(char *s)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tdigits_value(char *s);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(digits_value(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['42'], ['123abc'], ['abc'], ['007'], ['2147483647']],
    ref: (a) => `${Number(a[0].match(/^[0-9]*/)[0] || 0)}\n`,
    solution: fn('int\tdigits_value(char *s)', `\tint\tn;
\tint\ti;

\tn = 0;
\ti = 0;
\twhile (s[i] >= '0' && s[i] <= '9')
\t{
\t\tn = n * 10 + (s[i] - '0');
\t\ti++;
\t}
\treturn (n);
`),
  },

  calc: {
    rate: [1, 'logic'],
    title: { pt: 'Escolher pela operação', en: 'Choosing by operator' },
    body: {
      pt: h`<p>Quando o comportamento depende de um carácter (<code>+</code>, <code>-</code>, …), uma cadeia de <code>if</code> / <code>else if</code> resolve:</p>
<pre>if (op == '+')
	return (a + b);
else if (op == '-')
	return (a - b);</pre>
<p>Compara com <code>'+'</code> (um carácter, plicas), não com <code>"+"</code> (uma string, aspas).</p>`,
      en: h`<p>When the behaviour depends on a character (<code>+</code>, <code>-</code>, …), an <code>if</code> / <code>else if</code> chain does it:</p>
<pre>if (op == '+')
	return (a + b);
else if (op == '-')
	return (a - b);</pre>
<p>Compare with <code>'+'</code> (a character, single quotes), not <code>"+"</code> (a string, double quotes).</p>`,
    },
    task: {
      pt: h`Escreve <code>calc</code> para <code>+</code>, <code>-</code> e <code>*</code>. O teste passa os números e a operação como no <code>do_op</code>: <code>2 + 3</code>.`,
      en: h`Write <code>calc</code> for <code>+</code>, <code>-</code> and <code>*</code>. The test passes the numbers and the operator as in <code>do_op</code>: <code>2 + 3</code>.`,
    },
    kind: 'function',
    starter: fn('int\tcalc(int a, char op, int b)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tcalc(int a, char op, int b);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(calc(atoi(argv[1]), argv[2][0], atoi(argv[3])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['2', '+', '3'], ['10', '-', '42'], ['6', '*', '7'], ['-4', '*', '5']],
    ref: (a) => {
      const [x, y] = [Number(a[0]), Number(a[2])];
      return `${a[1] === '+' ? x + y : a[1] === '-' ? x - y : x * y}\n`;
    },
    solution: fn('int\tcalc(int a, char op, int b)', `\tif (op == '+')
\t\treturn (a + b);
\telse if (op == '-')
\t\treturn (a - b);
\telse if (op == '*')
\t\treturn (a * b);
\treturn (0);
`),
  },

  diff: {
    rate: [2, 'logic'],
    title: { pt: 'Onde duas strings diferem', en: 'Where two strings differ' },
    body: {
      pt: h`<p>Para comparar duas strings, avanças nas duas ao mesmo tempo enquanto são iguais e nenhuma acabou:</p>
<pre>while (a[i] &amp;&amp; a[i] == b[i])
	i++;</pre>
<p>Basta testar o fim de <code>a</code>: se <code>b</code> acabar primeiro, <code>b[i]</code> é <code>'\0'</code> e já é diferente de <code>a[i]</code>. Depois, <code>ft_strcmp</code> devolve <code>a[i] - b[i]</code> (como <code>unsigned char</code>).</p>`,
      en: h`<p>To compare two strings, move through both together while they are equal and neither has ended:</p>
<pre>while (a[i] &amp;&amp; a[i] == b[i])
	i++;</pre>
<p>Testing the end of <code>a</code> is enough: if <code>b</code> ends first, <code>b[i]</code> is <code>'\0'</code> and already differs from <code>a[i]</code>. Then <code>ft_strcmp</code> returns <code>a[i] - b[i]</code> (as <code>unsigned char</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>first_diff</code>: devolve a posição do primeiro carácter diferente entre <code>a</code> e <code>b</code> (o comprimento, se forem iguais).`,
      en: h`Write <code>first_diff</code>: return the position of the first different character between <code>a</code> and <code>b</code> (the length, if they are equal).`,
    },
    kind: 'function',
    starter: fn('int\tfirst_diff(char *a, char *b)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
int\tfirst_diff(char *a, char *b);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(first_diff(argv[1], argv[2]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['abc', 'abd'], ['hello', 'hello'], ['ab', 'abc'], ['', 'x'], ['xyz', 'ayz']],
    ref: (a) => {
      let i = 0;
      while (i < a[0].length && a[0][i] === a[1][i]) i++;
      return `${i}\n`;
    },
    solution: fn('int\tfirst_diff(char *a, char *b)', `\tint\ti;

\ti = 0;
\twhile (a[i] && a[i] == b[i])
\t\ti++;
\treturn (i);
`),
  },

  malloc: {
    rate: [2, 'logic'],
    title: { pt: 'Reservar memória com malloc', en: 'Allocating memory with malloc' },
    body: {
      pt: h`<p>Para devolver uma string nova, reservas espaço com <code>malloc</code> (de <code>&lt;stdlib.h&gt;</code>). Para <code>n</code> caracteres precisas de <code>n + 1</code> bytes: o último é o <code>'\0'</code>.</p>
<pre>s = malloc(n + 1);
if (!s)
	return (NULL);   /* malloc pode falhar */
...
s[n] = '\0';</pre>`,
      en: h`<p>To return a new string, allocate space with <code>malloc</code> (from <code>&lt;stdlib.h&gt;</code>). For <code>n</code> characters you need <code>n + 1</code> bytes: the last one is the <code>'\0'</code>.</p>
<pre>s = malloc(n + 1);
if (!s)
	return (NULL);   /* malloc can fail */
...
s[n] = '\0';</pre>`,
    },
    task: {
      pt: h`Escreve <code>repeat_char</code>: devolve uma string nova (com <code>malloc</code>) com <code>n</code> cópias de <code>c</code>.`,
      en: h`Write <code>repeat_char</code>: return a new string (with <code>malloc</code>) made of <code>n</code> copies of <code>c</code>.`,
    },
    kind: 'function',
    starter: `#include <stdlib.h>\n\nchar\t*repeat_char(char c, int n)\n{\n\t\n\treturn (NULL);\n}\n`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
char\t*repeat_char(char c, int n);
int\tmain(int argc, char **argv)
{
\tchar\t*s;
\tint\t\ti;

\t(void)argc;
\ts = repeat_char(argv[1][0], atoi(argv[2]));
\tif (!s)
\t\treturn (write(1, "NULL\\n", 5), 0);
\ti = 0;
\twhile (s[i])
\t\twrite(1, &s[i++], 1);
\twrite(1, "\\n", 1);
\tfree(s);
\treturn (0);
}
`,
    tests: [['a', '3'], ['x', '0'], ['-', '10']],
    ref: (a) => `${a[0][0].repeat(Number(a[1]))}\n`,
    solution: `#include <stdlib.h>

char\t*repeat_char(char c, int n)
{
\tchar\t*s;
\tint\t\ti;

\ts = malloc(n + 1);
\tif (!s)
\t\treturn (NULL);
\ti = 0;
\twhile (i < n)
\t\ts[i++] = c;
\ts[n] = '\\0';
\treturn (s);
}
`,
  },

  reverse: {
    rate: [3, 'both'],
    title: { pt: 'Inverter no sítio', en: 'Reversing in place' },
    body: {
      pt: h`<p>Para inverter sem criar outro array, trocas o primeiro com o último, o segundo com o penúltimo… até ao meio:</p>
<pre>i = 0;
while (i &lt; size / 2)
{
	tmp = tab[i];
	tab[i] = tab[size - 1 - i];
	tab[size - 1 - i] = tmp;
	i++;
}</pre>
<p>Se fores até ao fim, cada par é trocado duas vezes e fica tudo como estava.</p>`,
      en: h`<p>To reverse without another array, swap the first with the last, the second with the one before last… up to the middle:</p>
<pre>i = 0;
while (i &lt; size / 2)
{
	tmp = tab[i];
	tab[i] = tab[size - 1 - i];
	tab[size - 1 - i] = tmp;
	i++;
}</pre>
<p>If you go all the way to the end, each pair is swapped twice and nothing changes.</p>`,
    },
    task: {
      pt: h`Escreve <code>rev_tab</code>, que inverte a ordem dos <code>size</code> inteiros de <code>tab</code>.`,
      en: h`Write <code>rev_tab</code>, which reverses the order of the <code>size</code> integers in <code>tab</code>.`,
    },
    kind: 'function',
    starter: fn('void\trev_tab(int *tab, int size)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\trev_tab(int *tab, int size);
${NBR}int\tmain(int argc, char **argv)
{
\tint\ttab[64];
\tint\ti;

\ti = 0;
\twhile (i < argc - 1)
\t{
\t\ttab[i] = atoi(argv[i + 1]);
\t\ti++;
\t}
\trev_tab(tab, argc - 1);
\ti = 0;
\twhile (i < argc - 1)
\t{
\t\tif (i > 0)
\t\t\twrite(1, " ", 1);
\t\tput_nbr_t(tab[i++]);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '2', '3'], ['5'], ['1', '2', '3', '4'], []],
    ref: (a) => `${[...a].reverse().map(Number).join(' ')}\n`,
    solution: fn('void\trev_tab(int *tab, int size)', `\tint\ti;
\tint\ttmp;

\ti = 0;
\twhile (i < size / 2)
\t{
\t\ttmp = tab[i];
\t\ttab[i] = tab[size - 1 - i];
\t\ttab[size - 1 - i] = tmp;
\t\ti++;
\t}
`),
  },

  bits: {
    rate: [3, 'math'],
    title: { pt: 'Ler os bits de um número', en: 'Reading the bits of a number' },
    body: {
      pt: h`<p>Dois operadores chegam para ler bits:</p>
<ul><li><code>n &amp; 1</code>: o último bit (1 se <code>n</code> for ímpar);</li><li><code>n &gt;&gt; 1</code>: tira o último bit (divide por 2).</li></ul>
<pre>while (n)
{
	if (n &amp; 1)
		count++;
	n = n &gt;&gt; 1;
}</pre>
<p>Uma potência de 2 tem exatamente um bit a 1 (8 = <code>1000</code>).</p>`,
      en: h`<p>Two operators are enough to read bits:</p>
<ul><li><code>n &amp; 1</code>: the last bit (1 if <code>n</code> is odd);</li><li><code>n &gt;&gt; 1</code>: drops the last bit (divides by 2).</li></ul>
<pre>while (n)
{
	if (n &amp; 1)
		count++;
	n = n &gt;&gt; 1;
}</pre>
<p>A power of 2 has exactly one bit set (8 = <code>1000</code>).</p>`,
    },
    task: {
      pt: h`Escreve <code>count_bits</code>: devolve quantos bits a 1 tem <code>n</code>.`,
      en: h`Write <code>count_bits</code>: return how many bits of <code>n</code> are 1.`,
    },
    kind: 'function',
    starter: fn('int\tcount_bits(unsigned int n)', '\t\n\treturn (0);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tcount_bits(unsigned int n);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(count_bits((unsigned int)atoi(argv[1])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0'], ['1'], ['7'], ['8'], ['255'], ['1024']],
    ref: (a) => `${Number(a[0]).toString(2).replace(/0/g, '').length}\n`,
    solution: fn('int\tcount_bits(unsigned int n)', `\tint\tcount;

\tcount = 0;
\twhile (n)
\t{
\t\tif (n & 1)
\t\t\tcount++;
\t\tn = n >> 1;
\t}
\treturn (count);
`),
  },

  biti: {
    rate: [3, 'math'],
    title: { pt: 'O bit na posição i', en: 'The bit at position i' },
    body: {
      pt: h`<p>Para ler o bit <code>i</code> sem estragar <code>n</code>, desloca-o para o fim e fica só com ele:</p>
<pre>bit = (n &gt;&gt; i) &amp; 1;</pre>
<p>Para escrever os bits do mais significativo para o menos (como se lê um número), <code>i</code> começa no maior e desce até 0.</p>`,
      en: h`<p>To read bit <code>i</code> without changing <code>n</code>, shift it to the end and keep only it:</p>
<pre>bit = (n &gt;&gt; i) &amp; 1;</pre>
<p>To write the bits from most to least significant (the way you read a number), <code>i</code> starts at the highest and goes down to 0.</p>`,
    },
    task: {
      pt: h`Escreve <code>put_bits4</code>: escreve os 4 bits mais baixos de <code>n</code>, do bit 3 ao bit 0 (5 → <code>0101</code>).`,
      en: h`Write <code>put_bits4</code>: write the 4 lowest bits of <code>n</code>, from bit 3 down to bit 0 (5 → <code>0101</code>).`,
    },
    kind: 'function',
    starter: fn('void\tput_bits4(unsigned char n)'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
void\tput_bits4(unsigned char n);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_bits4((unsigned char)atoi(argv[1]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0'], ['5'], ['15'], ['16'], ['9']],
    ref: (a) => `${(Number(a[0]) & 15).toString(2).padStart(4, '0')}\n`,
    solution: fn('void\tput_bits4(unsigned char n)', `\tint\ti;

\ti = 3;
\twhile (i >= 0)
\t{
\t\tif ((n >> i) & 1)
\t\t\twrite(1, "1", 1);
\t\telse
\t\t\twrite(1, "0", 1);
\t\ti--;
\t}
`),
  },

  setbit: {
    rate: [3, 'math'],
    title: { pt: 'Ligar bits e construir números', en: 'Setting bits and building numbers' },
    body: {
      pt: h`<p><code>1 &lt;&lt; i</code> é um número só com o bit <code>i</code> a 1, e <code>|</code> junta bits:</p>
<pre>n = n | (1 &lt;&lt; i);     /* liga o bit i */</pre>
<p>Para construir um número bit a bit (como no <code>reverse_bits</code>), abres espaço à direita e pões lá o bit novo:</p>
<pre>res = (res &lt;&lt; 1) | bit;</pre>`,
      en: h`<p><code>1 &lt;&lt; i</code> is a number with only bit <code>i</code> set, and <code>|</code> joins bits:</p>
<pre>n = n | (1 &lt;&lt; i);     /* sets bit i */</pre>
<p>To build a number bit by bit (as in <code>reverse_bits</code>), make room on the right and put the new bit there:</p>
<pre>res = (res &lt;&lt; 1) | bit;</pre>`,
    },
    task: {
      pt: h`Escreve <code>set_bit</code>: devolve <code>n</code> com o bit <code>i</code> (0 a 7) ligado.`,
      en: h`Write <code>set_bit</code>: return <code>n</code> with bit <code>i</code> (0 to 7) set.`,
    },
    kind: 'function',
    starter: fn('unsigned char\tset_bit(unsigned char n, int i)', '\t\n\treturn (n);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
unsigned char\tset_bit(unsigned char n, int i);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(set_bit((unsigned char)atoi(argv[1]), atoi(argv[2])));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['0', '0'], ['0', '7'], ['5', '1'], ['5', '0']],
    ref: (a) => `${(Number(a[0]) | (1 << Number(a[1]))) & 255}\n`,
    solution: fn('unsigned char\tset_bit(unsigned char n, int i)', '\treturn (n | (1 << i));\n'),
  },

  findfrom: {
    rate: [3, 'logic'],
    title: { pt: 'Continuar a procurar de onde paraste', en: 'Searching on from where you stopped' },
    body: {
      pt: h`<p>Às vezes procuras vários caracteres <b>por ordem</b> noutra string. Em vez de recomeçar do início, cada procura continua de onde a anterior parou:</p>
<pre>while (s[j] &amp;&amp; s[j] != c)
	j++;            /* j não volta a 0 */</pre>
<p>É assim que o <code>wdmatch</code> confirma que as letras aparecem pela ordem certa.</p>`,
      en: h`<p>Sometimes you look for several characters <b>in order</b> in another string. Instead of starting over, each search goes on from where the last one stopped:</p>
<pre>while (s[j] &amp;&amp; s[j] != c)
	j++;            /* j doesn't go back to 0 */</pre>
<p>That's how <code>wdmatch</code> checks that the letters appear in the right order.</p>`,
    },
    task: {
      pt: h`Escreve <code>find_from</code>: devolve a primeira posição, a partir de <code>j</code>, onde <code>s</code> tem o carácter <code>c</code>, ou -1 se não houver.`,
      en: h`Write <code>find_from</code>: return the first position, from <code>j</code> on, where <code>s</code> has the character <code>c</code>, or -1 if there is none.`,
    },
    kind: 'function',
    starter: fn('int\tfind_from(char *s, int j, char c)', '\t\n\treturn (-1);\n'),
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\tfind_from(char *s, int j, char c);
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(find_from(argv[1], atoi(argv[2]), argv[3][0]));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['banana', '0', 'n'], ['banana', '3', 'n'], ['banana', '5', 'n'], ['abc', '0', 'z']],
    ref: (a) => `${a[0].indexOf(a[2][0], Number(a[1]))}\n`,
    solution: fn('int\tfind_from(char *s, int j, char c)', `\twhile (s[j] && s[j] != c)
\t\tj++;
\tif (s[j])
\t\treturn (j);
\treturn (-1);
`),
  },
// ---------------------------------------------------------------- checkpoints
  // A checkpoint mixes the techniques learned so far in one bigger challenge (uses: the lessons).
  cp1a: {
    checkpoint: true,
    uses: ['argv', 'skip', 'word', 'walk', 'putnbr'],
    rate: [2, 'logic'],
    title: { pt: 'Teste: palavra e tamanho', en: 'Test: word and length' },
    body: {
      pt: h`<p>Hora de juntar o que já sabes. Não há técnica nova: só peças que já usaste, encaixadas umas nas outras.</p>
<p>Pensa por partes: primeiro ler o argumento, depois chegar à palavra, depois escrevê-la a contar, e por fim escrever o número.</p>`,
      en: h`<p>Time to put together what you know. No new technique: only pieces you have already used, fitted together.</p>
<p>Think in parts: first read the argument, then reach the word, then write it while counting, and finally write the number.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, escreve a sua <b>primeira palavra</b> (separadas por espaços ou tabs), um espaço e o <b>número de letras</b> dela: <code>"  hello world"</code> → <code>hello 5</code>. Se não houver palavra, ou o número de argumentos não for 1, escreve só <code>\n</code>.`,
      en: h`With exactly 1 argument, write its <b>first word</b> (separated by spaces or tabs), a space and its <b>number of letters</b>: <code>"  hello world"</code> → <code>hello 5</code>. If there is no word, or the number of arguments isn't 1, write only <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  hello world'], ['abc'], ['\t supercalifragilistic x'], ['   '], [], ['a', 'b'], ['']],
    ref: (a) => {
      const w = a.length === 1 ? a[0].replace(/^[ \t]+/, '').match(/^[^ \t]*/)[0] : '';
      return w ? `${w} ${w.length}\n` : '\n';
    },
    solution: `#include <unistd.h>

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
\tint\tn;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\ti++;
\t\tn = 0;
\t\twhile (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
\t\t{
\t\t\twrite(1, &argv[1][i++], 1);
\t\t\tn++;
\t\t}
\t\tif (n > 0)
\t\t{
\t\t\twrite(1, " ", 1);
\t\t\tput_nbr(n);
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp1b: {
    checkpoint: true,
    uses: ['argv', 'skip', 'backwards', 'case'],
    rate: [3, 'logic'],
    title: { pt: 'Teste: ao contrário e em maiúsculas', en: 'Test: backwards and in capitals' },
    body: {
      pt: h`<p>Junta «saltar espaços», «percorrer de trás para a frente» e «maiúsculas».</p>
<p>Dica: guarda onde começa o texto (depois dos espaços) e anda para trás a partir do fim até lá.</p>`,
      en: h`<p>It joins "skipping spaces", "walking backwards" and "upper case".</p>
<p>Hint: keep where the text starts (after the spaces) and walk back from the end down to there.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, ignora os espaços e tabs do início e escreve o resto <b>ao contrário</b>, com as minúsculas em <b>maiúsculas</b>: <code>"  ab c"</code> → <code>C BA</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, ignore the leading spaces and tabs and write the rest <b>backwards</b>, with lower case letters in <b>upper case</b>: <code>"  ab c"</code> → <code>C BA</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  ab c'], ['Hello, World!'], ['\t\t42 Lisboa '], ['   '], [], ['x', 'y']],
    ref: (a) => `${a.length === 1 ? [...a[0].replace(/^[ \t]+/, '')].reverse().join('').replace(/[a-z]/g, (c) => c.toUpperCase()) : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\t\tstart;
\tint\t\ti;
\tchar\tc;

\tif (argc == 2)
\t{
\t\tstart = 0;
\t\twhile (argv[1][start] == ' ' || argv[1][start] == '\\t')
\t\t\tstart++;
\t\ti = start;
\t\twhile (argv[1][i])
\t\t\ti++;
\t\twhile (--i >= start)
\t\t{
\t\t\tc = argv[1][i];
\t\t\tif (c >= 'a' && c <= 'z')
\t\t\t\tc = c - 32;
\t\t\twrite(1, &c, 1);
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp2a: {
    checkpoint: true,
    uses: ['argv', 'find', 'seen'],
    rate: [3, 'logic'],
    title: { pt: 'Teste: o que só está na primeira', en: 'Test: only in the first one' },
    body: {
      pt: h`<p>O <code>inter</code> escreve o que está nas duas strings. Agora fazes o contrário, com as mesmas peças: procurar um carácter e a tabela <code>seen</code>.</p>`,
      en: h`<p><code>inter</code> writes what is in both strings. Now you do the opposite, with the same pieces: looking for a character and the <code>seen</code> table.</p>`,
    },
    task: {
      pt: h`Com exatamente 2 argumentos, escreve os caracteres do primeiro que <b>não</b> aparecem no segundo, pela ordem e sem repetir: <code>"hello world" "lo"</code> → <code>he wrd</code>. Termina sempre com <code>\n</code>.`,
      en: h`With exactly 2 arguments, write the characters of the first that do <b>not</b> appear in the second, in order and without repeats: <code>"hello world" "lo"</code> → <code>he wrd</code>. Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['hello world', 'lo'], ['abcabc', ''], ['aaa', 'a'], ['', 'x'], ['padinton', 'paqefwtdjetyiytjneytjoeyjnejeyj'], ['one']],
    ref: (a) => `${a.length === 2 ? [...new Set([...a[0]].filter((c) => !a[1].includes(c)))].join('') : ''}\n`,
    solution: `#include <unistd.h>

int\thas_char(char *s, char c)
{
\twhile (*s)
\t\tif (*s++ == c)
\t\t\treturn (1);
\treturn (0);
}

int\tmain(int argc, char **argv)
{
\tchar\tseen[256];
\tint\t\ti;

\tif (argc == 3)
\t{
\t\ti = 0;
\t\twhile (i < 256)
\t\t\tseen[i++] = 0;
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (!has_char(argv[2], argv[1][i]) && !seen[(unsigned char)argv[1][i]])
\t\t\t{
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\t\tseen[(unsigned char)argv[1][i]] = 1;
\t\t\t}
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  cp2b: {
    checkpoint: true,
    uses: ['argv', 'skip', 'digits', 'biti'],
    rate: [4, 'both'],
    title: { pt: 'Teste: de texto para binário', en: 'Test: from text to binary' },
    body: {
      pt: h`<p>Ler um número escrito em texto e mostrá-lo em binário: junta «de texto para número» e «o bit na posição i».</p>
<p>Dica: o bit mais alto de um <code>int</code> positivo é o 30. Desce de lá até 0 e só começa a escrever no primeiro <code>1</code>.</p>`,
      en: h`<p>Read a number written as text and show it in binary: it joins "from text to number" and "the bit at position i".</p>
<p>Hint: the highest bit of a positive <code>int</code> is bit 30. Go down from there to 0 and only start writing at the first <code>1</code>.</p>`,
    },
    task: {
      pt: h`Com exatamente 1 argumento, salta os espaços do início, lê os algarismos que vêm a seguir e escreve esse número em <b>binário</b>, sem zeros à esquerda: <code>"  10abc"</code> → <code>1010</code>. Se não houver algarismos, o número é 0 (escreve <code>0</code>). Termina sempre com <code>\n</code>.`,
      en: h`With exactly 1 argument, skip the leading spaces, read the digits that follow and write that number in <b>binary</b>, without leading zeros: <code>"  10abc"</code> → <code>1010</code>. If there are no digits, the number is 0 (write <code>0</code>). Always end with <code>\n</code>.`,
    },
    kind: 'program',
    starter: PROGRAM,
    tests: [['  10abc'], ['1'], ['0'], ['255'], ['abc'], ['\t 2147483647'], [], ['1', '2']],
    ref: (a) => {
      if (a.length !== 1) return '\n';
      const m = a[0].replace(/^[ \t]+/, '').match(/^[0-9]*/)[0];
      return `${Number(m || 0).toString(2)}\n`;
    },
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\tn;
\tint\ti;
\tint\tstarted;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (argv[1][i] == ' ' || argv[1][i] == '\\t')
\t\t\ti++;
\t\tn = 0;
\t\twhile (argv[1][i] >= '0' && argv[1][i] <= '9')
\t\t\tn = n * 10 + (argv[1][i++] - '0');
\t\tstarted = 0;
\t\ti = 30;
\t\twhile (i >= 0)
\t\t{
\t\t\tif ((n >> i) & 1)
\t\t\t\tstarted = 1;
\t\t\tif (started || i == 0)
\t\t\t\twrite(1, (n >> i) & 1 ? "1" : "0", 1);
\t\t\ti--;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },
};

export const LESSONS = { ...BASE, ...MORE, ...TOOLS, ...TRICKS, ...BUGS, ...TRAPS, ...EXTRAS };

// One path, in the order things are best learned (not by exam level): units of lesson
// ids, with '#<exercise>' for "now you can do it" as soon as every piece it needs has
// been taught. Lessons marked optional only explain and don't count for the progress.
export const TRAIL = [
  {
    id: 'basics',
    title: { pt: 'Primeiros passos', en: 'First steps' },
    sub: { pt: 'Escrever, ler argumentos e percorrer strings', en: 'Writing, reading arguments and walking strings' },
    steps: ['t_basics', 'putchar', 'o_header', 'argv', 'walk', 'writelen', 'o_while', '#ft_putstr', '#ft_strlen', 'skip', 'word', 'w_sub', '#first_word', 'bug_nl',
      'copy', '#ft_strcpy', 'pointer', '#ft_swap', 'o_debug', 'o_testmain', 'o_edge', 'o_errors', 'bug_eq', 'o_norm'],
  },
  {
    id: 'letters',
    title: { pt: 'Mexer em letras', en: 'Working with letters' },
    sub: { pt: 'Contas com caracteres, maiúsculas e o alfabeto', en: 'Arithmetic with characters, case and the alphabet' },
    steps: ['t_letters', 'ascii', 'o_chars', 'case', 'lower', 'elseif', '#ulstr', 'repeatn', '#repeat_alpha', 'wrap', 'bug_wrap', '#rotone', '#rot_13', 'mirror', '#alpha_mirror',
      'onechar', 'cmp01', '#search_and_replace', 'backwards', 'bug_rev', '#rev_print', 'cp1b'],
  },
  {
    id: 'numbers',
    title: { pt: 'Números', en: 'Numbers' },
    sub: { pt: 'Escrever e ler números, divisores, primos e bases', en: 'Writing and reading numbers, divisors, primes and bases' },
    steps: ['t_numbers', 'putnbr', 'o_recursion', 'cp1a', 'modulo', '#fizzbuzz', 'digits', 'atoisign', 'bug_atoi', '#ft_atoi', 'calc', 'early', 'printf', '#do_op', '#paramsum', '#tab_mult',
      'gcd', '#pgcd', '#lcm', 'prime', '#add_prime_sum', 'cp3a', 'factor', '#fprime', 'hex', 'w_lit', '#print_hex', 'basedigit', '#ft_atoi_base', 'o_types'],
  },
  {
    id: 'search',
    title: { pt: 'Procurar e comparar', en: 'Searching and comparing' },
    sub: { pt: 'Encontrar caracteres, não repetir e comparar strings', en: 'Finding characters, no repeats and comparing strings' },
    steps: ['t_search', 'find', 'seen', 'o_unsigned', 'bug_seen', '#inter', '#union', 'cp2a', 'diff', '#ft_strcmp', '#ft_strcspn', '#ft_strspn', 'returnptr', '#ft_strpbrk',
      'findfrom', '#wdmatch', '#hidenp'],
  },
  {
    id: 'words',
    title: { pt: 'Palavras', en: 'Words' },
    sub: { pt: 'Onde começam e acabam, e como as separar', en: 'Where they start and end, and how to separate them' },
    steps: ['t_words', 'trim', '#last_word', 'helpers', 'demorgan', 'words', 'sep', 'flag', '#epur_str', '#expand_str', 'eachline', 'wordedge', 'bug_reset', '#str_capitalizer', '#rstr_capitalizer',
      '#camel_to_snake', '#snake_to_camel', 'cp3b', 'o_tricks', 'o_patterns', 'cp_tricks'],
  },
  {
    id: 'memory',
    title: { pt: 'Memória e arrays', en: 'Memory and arrays' },
    sub: { pt: 'malloc, arrays de int e de strings, ordenar', en: 'malloc, int and string arrays, sorting' },
    steps: ['t_memory', 'malloc', 'o_memory', 'o_segfault', '#ft_strdup', 'reverse', '#ft_strrev', '#max', 'abs', 'step', 'intarray', 'bug_range', '#ft_range', '#ft_rrange',
      'o_intmin', 'bug_intmin', 'ndigits', 'fillback', '#ft_itoa', 'ndup', 'tab', 'cp_split', '#ft_split', 'wordstart', '#rev_wstr', '#rostring', 'cp4a', 'sort', '#sort_int_tab'],
  },
  {
    id: 'bits',
    title: { pt: 'Bits', en: 'Bits' },
    sub: { pt: 'Ler, ligar e trocar bits', en: 'Reading, setting and swapping bits' },
    steps: ['t_bits', 'bits', 'o_bits', '#is_power_of_2', 'biti', '#print_bits', 'setbit', '#reverse_bits', '#swap_bits', 'cp2b', 'flags', '#options'],
  },
  {
    id: 'lists',
    title: { pt: 'Listas, ponteiros e recursão', en: 'Lists, pointers and recursion' },
    sub: { pt: 'Listas ligadas, ponteiros para funções e flood fill', en: 'Linked lists, function pointers and flood fill' },
    steps: ['t_lists', 'o_struct', 'list', 'bug_list', '#ft_list_size', 'fnptr', '#ft_list_foreach', 'listsort', '#sort_list', 'ptrptr', 'voidptr', 'removemid', '#ft_list_remove_if',
      'recur', 'grid', 'cp_region', '#flood_fill', 'cp4b'],
  },
];

/** Every lesson id in trail order, for previous / next. */
export const LESSON_ORDER = TRAIL.flatMap((u) => u.steps.filter((s) => !s.startsWith('#')));
/** The lessons that count for the progress (not the optional ones). */
export const REQUIRED = LESSON_ORDER.filter((id) => !LESSONS[id].optional);
