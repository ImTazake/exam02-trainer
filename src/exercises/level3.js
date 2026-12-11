// Level 3 exercises. See ./index.js for the format.
import { PROGRAM_STARTER, words } from './util.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export default [
  {
    id: 'epur_str',
    level: 3,
    kind: 'program',
    file: 'epur_str.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e mostra as suas palavras separadas por <b>exatamente um espaço</b>, sem espaços no início nem no fim, seguidas de <code>\\n</code>. As palavras são separadas por espaços ou tabs.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./epur_str "   isto   é\t um   teste  " | cat -e
isto é um teste$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['   this   is\t a   test  '], ['simples'], ['  '], [''], ['a b c'], ['\tum\t\tdois\t'], [], ['a', 'b']],
    ref: (args) => (args.length === 1 ? words(args[0]).join(' ') : '') + '\n',
    steps: [
      { title: 'A ideia',
        body: `<p>Escreve cada palavra; <b>antes</b> de cada palavra, exceto a primeira, escreve um espaço. Assim nunca há espaços a mais nem no fim.</p>` },
      { title: 'Em código',
        body: `<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\\t')
        i++;
    if (!s[i])
        break;
    if (!first)
        write(1, " ", 1);
    first = 0;
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\\t')
        write(1, &amp;s[i++], 1);
}</pre>` },
    ],
  },
  {
    id: 'pgcd',
    level: 3,
    kind: 'program',
    file: 'pgcd.c',
    allowed: 'printf, atoi, malloc, free',
    subject: `
      <p>Escreve um programa que recebe dois números inteiros positivos e mostra o seu <b>máximo divisor comum</b>, seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 2, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./pgcd 42 10 | cat -e
2$
$&gt; ./pgcd 14 77 | cat -e
7$</pre>`,
    starter: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\t
\treturn (0);
}
`,
    tests: [['42', '10'], ['14', '77'], ['17', '3'], ['100', '100'], ['1', '999'], ['42'], []],
    ref: (args) => (args.length === 2 ? `${gcd(Number(args[0]), Number(args[1]))}` : '') + '\n',
    steps: [
      { title: 'Algoritmo de Euclides',
        body: `<p>O MDC de <code>a</code> e <code>b</code> é igual ao MDC de <code>b</code> e <code>a % b</code>. Repetes até o resto ser 0.</p>` },
      { title: 'Em código',
        body: `<pre>while (b != 0)
{
    tmp = a % b;
    a = b;
    b = tmp;
}
printf("%d", a);</pre>
<p>O <code>\\n</code> escreve-se sempre no fim, mesmo com o número errado de argumentos.</p>` },
    ],
  },
  {
    id: 'ft_range',
    level: 3,
    kind: 'function',
    file: 'ft_range.c',
    allowed: 'malloc',
    prototype: 'int\t*ft_range(int start, int end);',
    subject: `
      <p>Escreve uma função que aloca e devolve um array com todos os inteiros de <code>start</code> a <code>end</code>, <b>incluindo os dois</b>.</p>
      <pre>int\t*ft_range(int start, int end);</pre>
      <p>Exemplos: (1, 3) → <code>1, 2, 3</code>; (0, -3) → <code>0, -1, -2, -3</code>; (5, 5) → <code>5</code>.</p>`,
    starter: `#include <stdlib.h>

int\t*ft_range(int start, int end)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
int *ft_range(int start, int end);
int main(int argc, char **argv)
{
    int start;
    int end;
    int n;
    int *tab;
    int i;

    if (argc < 3)
        return (0);
    start = atoi(argv[1]);
    end = atoi(argv[2]);
    n = (end > start ? end - start : start - end) + 1;
    tab = ft_range(start, end);
    i = 0;
    while (i < n)
    {
        printf("%d", tab[i]);
        printf(i + 1 < n ? " " : "\\n");
        i++;
    }
    free(tab);
    return (0);
}
`,
    tests: [['1', '3'], ['-1', '2'], ['0', '0'], ['0', '-3'], ['5', '1'], ['-2', '-2']],
    ref: ([a, b]) => {
      const s = Number(a);
      const e = Number(b);
      const out = [];
      for (let i = s; s <= e ? i <= e : i >= e; i += s <= e ? 1 : -1) out.push(i);
      return out.join(' ') + '\n';
    },
    steps: [
      { title: 'Tamanho do array',
        body: `<p>São <code>|end - start| + 1</code> números. Aloca <code>n * sizeof(int)</code>.</p>` },
      { title: 'Sentido',
        body: `<p>Se <code>start &lt;= end</code>, sobes de 1 em 1; senão, desces.</p>
<pre>step = (start &lt;= end) ? 1 : -1;
i = 0;
while (i &lt; n)
{
    tab[i] = start;
    start += step;
    i++;
}</pre>` },
    ],
  },
];
