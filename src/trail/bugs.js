// Optional trail lessons "Corrige o bug": code with one of the mistakes that fail most
// often at the exam. The person finds it and fixes it. They don't count for the progress.
import { h, NBR, LIST_MAIN, NODE } from './helpers.js';

const FIX = {
  pt: h`<span class="bug-hint">O código no editor tem <b>um</b> bug. Lê-o, carrega em Verificar para ver que teste falha, e corrige-o mudando o mínimo possível.</span>`,
  en: h`<span class="bug-hint">The code in the editor has <b>one</b> bug. Read it, press Check to see which test fails, and fix it changing as little as possible.</span>`,
};
const task = (pt, en) => ({ pt: `${pt} ${FIX.pt}`, en: `${en} ${FIX.en}` });
const title = (pt, en) => ({ pt: `Corrige o bug: ${pt}`, en: `Fix the bug: ${en}` });

// a test main that writes what a char function returns for each char of argv[1]
const CHAR_MAIN = (name) => `#include <unistd.h>
char\t${name}(char c);
int\tmain(int argc, char **argv)
{
\tchar\tc;
\tint\t\ti;

\ti = 0;
\twhile (argc == 2 && argv[1][i])
\t{
\t\tc = ${name}(argv[1][i++]);
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`;
// a test main that writes what an int function returns for argv[1]
const INT_MAIN = (proto, call) => `#include <unistd.h>
#include <stdlib.h>
${proto};
${NBR}int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_nbr_t(${call});
\twrite(1, "\\n", 1);
\treturn (0);
}
`;

export const BUGS = {
  bug_nl: {
    optional: true,
    rate: [1, 'logic'],
    title: title('o \\n que às vezes não sai', 'the \\n that sometimes goes missing'),
    body: {
      pt: h`<p>O erro mais comum nos programas do exame: o <code>\n</code> fica <b>dentro</b> do <code>if (argc == 2)</code>. Com o argumento certo funciona, e por isso parece bem; sem argumentos, o programa não escreve nada e o <code>grademe</code> falha.</p>
<pre>if (argc == 2)
{
	...
}
write(1, "\n", 1);   /* fora do if: sai sempre */</pre>
<p>Testa sempre <code>./a.out | cat -e</code>: tem de aparecer um <code>$</code> sozinho.</p>`,
      en: h`<p>The most common mistake in the exam's programs: the <code>\n</code> ends up <b>inside</b> the <code>if (argc == 2)</code>. With the right argument it works, so it looks fine; with no arguments the program writes nothing and <code>grademe</code> fails.</p>
<pre>if (argc == 2)
{
	...
}
write(1, "\n", 1);   /* outside the if: always written */</pre>
<p>Always test <code>./a.out | cat -e</code>: a <code>$</code> on its own has to show up.</p>`,
    },
    task: task('Com 1 argumento, o programa escreve-o até ao primeiro espaço. Termina sempre com <code>\\n</code>.',
      'With 1 argument, the program writes it up to the first space. It always ends with <code>\\n</code>.'),
    kind: 'program',
    starter: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (argv[1][i] && argv[1][i] != ' ')
\t\t{
\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t\twrite(1, "\\n", 1);
\t}
\treturn (0);
}
`,
    tests: [['hello world'], ['abc'], [], ['a', 'b']],
    ref: (a) => `${a.length === 1 ? a[0].split(' ')[0] : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (argv[1][i] && argv[1][i] != ' ')
\t\t{
\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  bug_eq: {
    optional: true,
    rate: [1, 'logic'],
    title: title('= em vez de ==', '= instead of =='),
    body: {
      pt: h`<p><code>=</code> <b>guarda</b> um valor; <code>==</code> <b>compara</b>. <code>if (c = ' ')</code> põe um espaço em <code>c</code> e é sempre verdadeiro.</p>
<p>Com <code>-Wall -Werror</code> o compilador apanha-o e nem compila. Habitua-te a ler a primeira linha do erro: diz o ficheiro, a linha e a coluna.</p>
<pre>count.c:9:14: error: using the result of an assignment
as a condition without parentheses [-Werror,-Wparentheses]</pre>`,
      en: h`<p><code>=</code> <b>stores</b> a value; <code>==</code> <b>compares</b>. <code>if (c = ' ')</code> puts a space in <code>c</code> and is always true.</p>
<p>With <code>-Wall -Werror</code> the compiler catches it and won't even compile. Get used to reading the error's first line: it gives the file, the line and the column.</p>
<pre>count.c:9:14: error: using the result of an assignment
as a condition without parentheses [-Werror,-Wparentheses]</pre>`,
    },
    task: task('<code>count_spaces</code> devolve quantos espaços tem <code>s</code>.', '<code>count_spaces</code> returns how many spaces <code>s</code> has.'),
    kind: 'function',
    starter: `#include <unistd.h>

int\tcount_spaces(char *s)
{
\tint\ti;
\tint\tcount;

\ti = 0;
\tcount = 0;
\twhile (s[i])
\t{
\t\tif (s[i] = ' ')
\t\t\tcount++;
\t\ti++;
\t}
\treturn (count);
}
`,
    testMain: INT_MAIN('int\tcount_spaces(char *s)', 'count_spaces(argv[1])'),
    tests: [['a b c'], ['abc'], ['  '], ['']],
    ref: (a) => `${a[0].split(' ').length - 1}\n`,
    solution: `#include <unistd.h>

int\tcount_spaces(char *s)
{
\tint\ti;
\tint\tcount;

\ti = 0;
\tcount = 0;
\twhile (s[i])
\t{
\t\tif (s[i] == ' ')
\t\t\tcount++;
\t\ti++;
\t}
\treturn (count);
}
`,
  },

  bug_wrap: {
    optional: true,
    rate: [1, 'logic'],
    title: title('o z que não dá a volta', "the z that doesn't wrap around"),
    body: {
      pt: h`<p>Nos exercícios que mexem no alfabeto (<code>rotone</code>, <code>rot_13</code>, <code>alpha_mirror</code>) os casos que falham são as <b>pontas</b>: <code>'z'</code> e <code>'Z'</code>. <code>'z' + 1</code> é <code>'{'</code>, não <code>'a'</code>.</p>
<p>Testa sempre com <code>"abcxyz ABCXYZ"</code>: apanha as duas pontas, as maiúsculas e um carácter que não é letra.</p>`,
      en: h`<p>In the exercises that move along the alphabet (<code>rotone</code>, <code>rot_13</code>, <code>alpha_mirror</code>) the cases that fail are the <b>ends</b>: <code>'z'</code> and <code>'Z'</code>. <code>'z' + 1</code> is <code>'{'</code>, not <code>'a'</code>.</p>
<p>Always test with <code>"abcxyz ABCXYZ"</code>: it catches both ends, the upper case and a character that isn't a letter.</p>`,
    },
    task: task('<code>next_letter</code> troca cada letra pela seguinte (<code>z</code> → <code>a</code>, <code>Z</code> → <code>A</code>) e deixa o resto igual.',
      '<code>next_letter</code> replaces each letter with the next one (<code>z</code> → <code>a</code>, <code>Z</code> → <code>A</code>) and leaves the rest alone.'),
    kind: 'function',
    starter: `#include <unistd.h>

char\tnext_letter(char c)
{
\tif ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'))
\t\treturn (c + 1);
\treturn (c);
}
`,
    testMain: CHAR_MAIN('next_letter'),
    tests: [['abc'], ['xyz ABC'], ['Zz!'], ['42']],
    ref: (a) => `${a[0].replace(/[a-zA-Z]/g, (c) => (c === 'z' ? 'a' : c === 'Z' ? 'A' : String.fromCharCode(c.charCodeAt(0) + 1)))}\n`,
    solution: `#include <unistd.h>

char\tnext_letter(char c)
{
\tif (c == 'z')
\t\treturn ('a');
\tif (c == 'Z')
\t\treturn ('A');
\tif ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'))
\t\treturn (c + 1);
\treturn (c);
}
`,
  },

  bug_rev: {
    optional: true,
    rate: [2, 'logic'],
    title: title('um a mais ao contrário', 'one too many, backwards'),
    body: {
      pt: h`<p>O erro «um a mais / um a menos» (<i>off-by-one</i>). Depois de contar, <code>i</code> está na posição do <code>'\0'</code>, não na última letra:</p>
<pre>"abc"   s[0]='a'  s[1]='b'  s[2]='c'  s[3]='\0'
         depois do while, i == 3</pre>
<p>Se começares a escrever em <code>s[i]</code>, o primeiro byte que sai é o <code>'\0'</code>: não se vê no ecrã, mas o <code>grademe</code> vê. Com <code>cat -e</code> aparece como <code>^@</code>.</p>`,
      en: h`<p>The off-by-one mistake. After counting, <code>i</code> is on the <code>'\0'</code>, not on the last letter:</p>
<pre>"abc"   s[0]='a'  s[1]='b'  s[2]='c'  s[3]='\0'
         after the while, i == 3</pre>
<p>If you start writing at <code>s[i]</code>, the first byte out is the <code>'\0'</code>: you can't see it on screen, but <code>grademe</code> can. With <code>cat -e</code> it shows up as <code>^@</code>.</p>`,
    },
    task: task('<code>put_rev</code> escreve <code>s</code> de trás para a frente.', '<code>put_rev</code> writes <code>s</code> backwards.'),
    kind: 'function',
    starter: `#include <unistd.h>

void\tput_rev(char *s)
{
\tint\ti;

\ti = 0;
\twhile (s[i])
\t\ti++;
\twhile (i >= 0)
\t{
\t\twrite(1, &s[i], 1);
\t\ti--;
\t}
}
`,
    testMain: `#include <unistd.h>
void\tput_rev(char *s);
int\tmain(int argc, char **argv)
{
\t(void)argc;
\tput_rev(argv[1]);
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['abc'], ['a'], ['hello world'], ['']],
    ref: (a) => `${[...a[0]].reverse().join('')}\n`,
    solution: `#include <unistd.h>

void\tput_rev(char *s)
{
\tint\ti;

\ti = 0;
\twhile (s[i])
\t\ti++;
\ti--;
\twhile (i >= 0)
\t{
\t\twrite(1, &s[i], 1);
\t\ti--;
\t}
}
`,
  },

  bug_atoi: {
    optional: true,
    rate: [1, 'math'],
    title: title("o algarismo sem - '0'", "the digit without - '0'"),
    body: {
      pt: h`<p>Um algarismo numa string é um <b>carácter</b>: <code>'7'</code> vale 55, não 7. Para ter o número tens de subtrair <code>'0'</code> (48):</p>
<pre>n = n * 10 + (s[i] - '0');</pre>
<p>Sem isso, <code>"42"</code> dá <code>52 * 10 + 50 = 570</code>. Quando um número sai muito maior do que devia, é quase sempre isto.</p>`,
      en: h`<p>A digit in a string is a <b>character</b>: <code>'7'</code> is 55, not 7. To get the number you subtract <code>'0'</code> (48):</p>
<pre>n = n * 10 + (s[i] - '0');</pre>
<p>Without it, <code>"42"</code> gives <code>52 * 10 + 50 = 570</code>. When a number comes out much bigger than it should, this is almost always why.</p>`,
    },
    task: task('<code>my_atoi</code> converte uma string com um <code>-</code> opcional e algarismos num <code>int</code>.',
      '<code>my_atoi</code> turns a string with an optional <code>-</code> and digits into an <code>int</code>.'),
    kind: 'function',
    starter: `#include <unistd.h>

int\tmy_atoi(char *s)
{
\tint\ti;
\tint\tsign;
\tint\tn;

\ti = 0;
\tsign = 1;
\tn = 0;
\tif (s[i] == '-')
\t{
\t\tsign = -1;
\t\ti++;
\t}
\twhile (s[i] >= '0' && s[i] <= '9')
\t{
\t\tn = n * 10 + s[i];
\t\ti++;
\t}
\treturn (n * sign);
}
`,
    testMain: INT_MAIN('int\tmy_atoi(char *s)', 'my_atoi(argv[1])'),
    tests: [['42'], ['-7'], ['0'], ['123456']],
    ref: (a) => `${Number(a[0])}\n`,
    solution: `#include <unistd.h>

int\tmy_atoi(char *s)
{
\tint\ti;
\tint\tsign;
\tint\tn;

\ti = 0;
\tsign = 1;
\tn = 0;
\tif (s[i] == '-')
\t{
\t\tsign = -1;
\t\ti++;
\t}
\twhile (s[i] >= '0' && s[i] <= '9')
\t{
\t\tn = n * 10 + (s[i] - '0');
\t\ti++;
\t}
\treturn (n * sign);
}
`,
  },

  bug_seen: {
    optional: true,
    rate: [2, 'logic'],
    title: title('a tabela que nunca é marcada', 'the table that is never marked'),
    body: {
      pt: h`<p>Com uma tabela <code>seen[256]</code> há três passos e é fácil esquecer um:</p>
<ol><li><b>pôr tudo a 0</b> antes de começar (um array local começa com lixo);</li>
<li><b>ver</b> se <code>seen[c]</code> já está a 1;</li>
<li><b>marcar</b> <code>seen[c] = 1</code> depois de escrever.</li></ol>
<p>Sem o passo 3, a tabela fica sempre a 0 e os repetidos saem todos. Usa <code>(unsigned char)</code> no índice, para os caracteres acima de 127 não darem um índice negativo.</p>`,
      en: h`<p>With a <code>seen[256]</code> table there are three steps and it's easy to forget one:</p>
<ol><li><b>set everything to 0</b> before starting (a local array starts with garbage);</li>
<li><b>check</b> whether <code>seen[c]</code> is already 1;</li>
<li><b>mark</b> <code>seen[c] = 1</code> after writing.</li></ol>
<p>Without step 3 the table stays at 0 and every repeat comes out. Use <code>(unsigned char)</code> for the index, so characters above 127 don't give a negative index.</p>`,
    },
    task: task('Com 1 argumento, escreve cada carácter só da primeira vez que aparece: <code>"hello"</code> → <code>helo</code>. Termina sempre com <code>\\n</code>.',
      'With 1 argument, write each character only the first time it shows up: <code>"hello"</code> → <code>helo</code>. Always end with <code>\\n</code>.'),
    kind: 'program',
    starter: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\tseen[256];
\tint\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (i < 256)
\t\t\tseen[i++] = 0;
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (!seen[(unsigned char)argv[1][i]])
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello'], ['aaa'], ['abcabc'], [''], []],
    ref: (a) => `${a.length === 1 ? [...new Set(a[0])].join('') : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\tseen[256];
\tint\ti;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\twhile (i < 256)
\t\t\tseen[i++] = 0;
\t\ti = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (!seen[(unsigned char)argv[1][i]])
\t\t\t\twrite(1, &argv[1][i], 1);
\t\t\tseen[(unsigned char)argv[1][i]] = 1;
\t\t\ti++;
\t\t}
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  bug_reset: {
    optional: true,
    rate: [2, 'logic'],
    title: title('o contador que não volta a 0', "the counter that doesn't go back to 0"),
    body: {
      pt: h`<p>Quando contas alguma coisa <b>por palavra</b> (letras, posição dentro da palavra, maiúscula ou não), o contador tem de voltar a 0 no início de cada palavra. Se o puseres a 0 só uma vez, antes do ciclo, ele vai somando de palavra para palavra.</p>
<p>O sinal: a primeira palavra dá certo e as seguintes dão números cada vez maiores. Testa sempre com mais de uma palavra.</p>`,
      en: h`<p>When you count something <b>per word</b> (letters, position inside the word, upper case or not), the counter has to go back to 0 at the start of each word. If you set it to 0 only once, before the loop, it keeps adding up from word to word.</p>
<p>The sign: the first word comes out right and the next ones give bigger and bigger numbers. Always test with more than one word.</p>`,
    },
    task: task('Com 1 argumento, escreve o tamanho da palavra mais comprida (palavras separadas por espaços, com no máximo 9 letras). Termina sempre com <code>\\n</code>.',
      'With 1 argument, write the length of the longest word (words separated by spaces, at most 9 letters). Always end with <code>\\n</code>.'),
    kind: 'program',
    starter: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tint\t\tlen;
\tint\t\tmax;
\tchar\tc;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\tlen = 0;
\t\tmax = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] != ' ')
\t\t\t\tlen++;
\t\t\tif (len > max)
\t\t\t\tmax = len;
\t\t\ti++;
\t\t}
\t\tc = '0' + max;
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['hello'], ['ab abcd a'], ['a b c'], ['  xy  '], []],
    ref: (a) => `${a.length === 1 ? Math.max(0, ...a[0].split(' ').map((w) => w.length)) : ''}\n`,
    solution: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\tint\t\ti;
\tint\t\tlen;
\tint\t\tmax;
\tchar\tc;

\tif (argc == 2)
\t{
\t\ti = 0;
\t\tlen = 0;
\t\tmax = 0;
\t\twhile (argv[1][i])
\t\t{
\t\t\tif (argv[1][i] != ' ')
\t\t\t\tlen++;
\t\t\telse
\t\t\t\tlen = 0;
\t\t\tif (len > max)
\t\t\t\tmax = len;
\t\t\ti++;
\t\t}
\t\tc = '0' + max;
\t\twrite(1, &c, 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
  },

  bug_range: {
    optional: true,
    rate: [2, 'math'],
    title: title('quantos números há de a a b', 'how many numbers from a to b'),
    body: {
      pt: h`<p>De 1 a 5 há <b>5</b> números, não 4: <code>end - start + 1</code>. É o off-by-one do <code>ft_range</code> e do <code>ft_rrange</code>.</p>
<p>Duas regras para não errar:</p>
<ul><li>experimenta com um caso pequeno à mão: de 3 a 3 tem de dar 1 número;</li>
<li>se <code>start</code> pode ser maior do que <code>end</code>, o tamanho é a distância (sem sinal) mais 1.</li></ul>`,
      en: h`<p>From 1 to 5 there are <b>5</b> numbers, not 4: <code>end - start + 1</code>. It's the off-by-one of <code>ft_range</code> and <code>ft_rrange</code>.</p>
<p>Two rules to get it right:</p>
<ul><li>try a small case by hand: from 3 to 3 has to give 1 number;</li>
<li>if <code>start</code> can be bigger than <code>end</code>, the size is the distance (without sign) plus 1.</li></ul>`,
    },
    task: task('<code>count_up</code> devolve um array com os números de <code>start</code> a <code>end</code> (inclusive, <code>start &lt;= end</code>) e guarda o tamanho em <code>*size</code>.',
      '<code>count_up</code> returns an array with the numbers from <code>start</code> to <code>end</code> (inclusive, <code>start &lt;= end</code>) and stores the size in <code>*size</code>.'),
    kind: 'function',
    starter: `#include <stdlib.h>

int\t*count_up(int start, int end, int *size)
{
\tint\t*tab;
\tint\ti;

\t*size = end - start;
\ttab = malloc(sizeof(int) * (*size + 1));
\tif (!tab)
\t\treturn (NULL);
\ti = 0;
\twhile (i < *size)
\t{
\t\ttab[i] = start + i;
\t\ti++;
\t}
\treturn (tab);
}
`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
int\t*count_up(int start, int end, int *size);
${NBR}int\tmain(int argc, char **argv)
{
\tint\t*tab;
\tint\tsize;
\tint\ti;

\t(void)argc;
\ttab = count_up(atoi(argv[1]), atoi(argv[2]), &size);
\ti = 0;
\twhile (i < size)
\t{
\t\tput_nbr_t(tab[i++]);
\t\twrite(1, " ", 1);
\t}
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '5'], ['3', '3'], ['-2', '2'], ['0', '1']],
    ref: (a) => {
      let s = '';
      for (let i = Number(a[0]); i <= Number(a[1]); i++) s += `${i} `;
      return `${s}\n`;
    },
    solution: `#include <stdlib.h>

int\t*count_up(int start, int end, int *size)
{
\tint\t*tab;
\tint\ti;

\t*size = end - start + 1;
\ttab = malloc(sizeof(int) * *size);
\tif (!tab)
\t\treturn (NULL);
\ti = 0;
\twhile (i < *size)
\t{
\t\ttab[i] = start + i;
\t\ti++;
\t}
\treturn (tab);
}
`,
  },

  bug_intmin: {
    optional: true,
    rate: [3, 'math'],
    title: title('o número mais negativo', 'the most negative number'),
    body: {
      pt: h`<p>Um <code>int</code> vai de <code>-2147483648</code> a <code>2147483647</code>. O mais negativo <b>não tem</b> positivo correspondente: <code>-(-2147483648)</code> não cabe e volta a dar <code>-2147483648</code>.</p>
<p>Por isso <code>if (n &lt; 0) n = -n;</code> falha só nesse número, e é exatamente o que o <code>grademe</code> testa no <code>ft_itoa</code> e no <code>put_nbr</code>. A solução mais simples: copiar para um <code>long</code> antes de trocar o sinal.</p>
<pre>long	nb;

nb = n;
if (nb &lt; 0)
	nb = -nb;   /* num long já cabe */</pre>`,
      en: h`<p>An <code>int</code> goes from <code>-2147483648</code> to <code>2147483647</code>. The most negative one <b>has no</b> positive match: <code>-(-2147483648)</code> doesn't fit and gives <code>-2147483648</code> again.</p>
<p>So <code>if (n &lt; 0) n = -n;</code> fails only on that number, and it's exactly what <code>grademe</code> tests in <code>ft_itoa</code> and <code>put_nbr</code>. The simplest fix: copy into a <code>long</code> before changing the sign.</p>
<pre>long	nb;

nb = n;
if (nb &lt; 0)
	nb = -nb;   /* fits in a long */</pre>`,
    },
    task: task('<code>put_nbr</code> escreve qualquer <code>int</code>, incluindo os dois limites.', '<code>put_nbr</code> writes any <code>int</code>, both limits included.'),
    kind: 'function',
    starter: `#include <unistd.h>

void\tput_nbr(int n)
{
\tchar\tc;

\tif (n < 0)
\t{
\t\twrite(1, "-", 1);
\t\tn = -n;
\t}
\tif (n > 9)
\t\tput_nbr(n / 10);
\tc = '0' + n % 10;
\twrite(1, &c, 1);
}
`,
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
    tests: [['42'], ['-5'], ['0'], ['2147483647'], ['-2147483648']],
    ref: (a) => `${a[0]}\n`,
    solution: `#include <unistd.h>

void\tput_nbr(int n)
{
\tlong\tnb;
\tchar\tc;

\tnb = n;
\tif (nb < 0)
\t{
\t\twrite(1, "-", 1);
\t\tnb = -nb;
\t}
\tif (nb > 9)
\t\tput_nbr(nb / 10);
\tc = '0' + nb % 10;
\twrite(1, &c, 1);
}
`,
  },

  bug_list: {
    optional: true,
    rate: [2, 'logic'],
    title: title('a lista vazia', 'the empty list'),
    body: {
      pt: h`<p>Uma lista pode estar <b>vazia</b>: o ponteiro é <code>NULL</code>. <code>while (lst-&gt;next)</code> lê <code>lst-&gt;next</code> antes de ver se <code>lst</code> existe, e numa lista vazia o programa crasha.</p>
<pre>while (lst)              /* pára depois do último */
	lst = lst-&gt;next;

while (lst-&gt;next)        /* pára NO último, crasha se lst == NULL */
	lst = lst-&gt;next;</pre>
<p>Usa <code>while (lst)</code> para percorrer todos; <code>while (lst-&gt;next)</code> só quando precisas mesmo de parar no último e já sabes que a lista não está vazia.</p>`,
      en: h`<p>A list can be <b>empty</b>: the pointer is <code>NULL</code>. <code>while (lst-&gt;next)</code> reads <code>lst-&gt;next</code> before checking that <code>lst</code> exists, and on an empty list the program crashes.</p>
<pre>while (lst)              /* stops after the last one */
	lst = lst-&gt;next;

while (lst-&gt;next)        /* stops ON the last one, crashes if lst == NULL */
	lst = lst-&gt;next;</pre>
<p>Use <code>while (lst)</code> to go through all of them; <code>while (lst-&gt;next)</code> only when you really need to stop on the last one and already know the list isn't empty.</p>`,
    },
    task: task('<code>list_count</code> devolve quantos nós tem a lista (0 se estiver vazia).', '<code>list_count</code> returns how many nodes the list has (0 if it is empty).'),
    kind: 'function',
    starter: `#include <stddef.h>

${NODE}
int\tlist_count(t_node *lst)
{
\tint\tcount;

\tcount = 1;
\twhile (lst->next)
\t{
\t\tcount++;
\t\tlst = lst->next;
\t}
\treturn (count);
}
`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
${LIST_MAIN}int\tlist_count(t_node *lst);
${NBR}int\tmain(int argc, char **argv)
{
\tput_nbr_t(list_count(build(argc, argv)));
\twrite(1, "\\n", 1);
\treturn (0);
}
`,
    tests: [['1', '2', '3'], ['7'], []],
    ref: (a) => `${a.length}\n`,
    solution: `#include <stddef.h>

${NODE}
int\tlist_count(t_node *lst)
{
\tint\tcount;

\tcount = 0;
\twhile (lst)
\t{
\t\tcount++;
\t\tlst = lst->next;
\t}
\treturn (count);
}
`,
  },
};
