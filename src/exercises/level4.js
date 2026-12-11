// Level 4 exercises. See ./index.js for the format.
import { PROGRAM_STARTER, words } from './util.js';

export default [
  {
    id: 'ft_itoa',
    level: 4,
    kind: 'function',
    file: 'ft_itoa.c',
    allowed: 'malloc',
    prototype: 'char\t*ft_itoa(int nbr);',
    subject: `
      <p>Escreve uma função que recebe um <code>int</code> e devolve uma string alocada com a sua representação em base 10.</p>
      <pre>char\t*ft_itoa(int nbr);</pre>
      <p>Tem de funcionar para todos os <code>int</code>, incluindo <code>-2147483648</code>.</p>`,
    starter: `#include <stdlib.h>

char\t*ft_itoa(int nbr)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
char *ft_itoa(int nbr);
int main(int argc, char **argv)
{
    char *s;

    if (argc < 2)
        return (0);
    s = ft_itoa(atoi(argv[1]));
    printf("%s\\n", s);
    free(s);
    return (0);
}
`,
    tests: [['0'], ['42'], ['-42'], ['7'], ['-1'], ['1000'], ['2147483647'], ['-2147483648']],
    ref: (args) => `${Number(args[0])}\n`,
    steps: [
      { title: 'Contar os dígitos',
        body: `<p>Usa um <code>long</code> para não teres problemas com <code>-2147483648</code> (o seu positivo não cabe num <code>int</code>).</p>
<pre>long n = nbr;
len = (n &lt;= 0);          /* espaço para '-' ou para o '0' */
while (n != 0)
{
    n /= 10;
    len++;
}</pre>` },
      { title: 'Preencher do fim para o início',
        body: `<pre>str = malloc(len + 1);
str[len] = '\\0';
n = nbr;
if (n &lt; 0)
{
    str[0] = '-';
    n = -n;
}
if (n == 0)
    str[0] = '0';
while (n &gt; 0)
{
    str[--len] = n % 10 + '0';
    n /= 10;
}</pre>` },
    ],
  },
  {
    id: 'ft_split',
    level: 4,
    kind: 'function',
    file: 'ft_split.c',
    allowed: 'malloc',
    prototype: 'char\t**ft_split(char *str);',
    subject: `
      <p>Escreve uma função que divide uma string em palavras e devolve um array de strings alocado, terminado por <code>NULL</code>.</p>
      <p>As palavras são separadas por espaços, tabs ou <code>\\n</code>.</p>
      <pre>char\t**ft_split(char *str);</pre>`,
    starter: `#include <stdlib.h>

char\t**ft_split(char *str)
{
\t
}
`,
    testMain: `#include <stdio.h>
char **ft_split(char *str);
int main(int argc, char **argv)
{
    char **tab;
    int i;

    if (argc < 2)
        return (0);
    tab = ft_split(argv[1]);
    i = 0;
    while (tab[i])
    {
        printf("[%s]\\n", tab[i]);
        i++;
    }
    printf("NULL\\n");
    return (0);
}
`,
    tests: [['hello world'], ['  muitos   espaços  '], ['única'], [''], ['   '], ['a\tb\nc'], ['um dois tres quatro']],
    ref: (args) => args[0].split(/[ \t\n]+/).filter(Boolean).map((w) => `[${w}]\n`).join('') + 'NULL\n',
    steps: [
      { title: 'Plano',
        body: `<ol><li>contar as palavras;</li><li>alocar <code>count + 1</code> ponteiros;</li><li>para cada palavra, alocar e copiar;</li><li>pôr <code>NULL</code> no fim.</li></ol>` },
      { title: 'Contar palavras',
        body: `<pre>count = 0;
i = 0;
while (str[i])
{
    while (str[i] &amp;&amp; is_sep(str[i]))
        i++;
    if (str[i])
        count++;
    while (str[i] &amp;&amp; !is_sep(str[i]))
        i++;
}</pre>` },
      { title: 'Copiar cada palavra',
        body: `<pre>/* start = início da palavra, i = fim */
tab[k] = malloc(i - start + 1);
j = 0;
while (start &lt; i)
    tab[k][j++] = str[start++];
tab[k][j] = '\\0';
k++;</pre>
<p>No fim: <code>tab[k] = NULL;</code></p>` },
    ],
  },
  {
    id: 'rev_wstr',
    level: 4,
    kind: 'program',
    file: 'rev_wstr.c',
    allowed: 'write, malloc, free',
    subject: `
      <p>Escreve um programa que recebe uma string e mostra as suas palavras <b>pela ordem inversa</b>, separadas por um espaço, seguidas de <code>\\n</code>. As palavras são separadas por espaços ou tabs.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./rev_wstr "o rato roeu a rolha" | cat -e
rolha a roeu rato o$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['the rat ate the cheese'], ['única'], ['  espaços  nas pontas  '], ['a\tb c'], [''], [], ['a', 'b']],
    ref: (args) => (args.length === 1 ? words(args[0]).reverse().join(' ') : '') + '\n',
    steps: [
      { title: 'Percorrer de trás para a frente',
        body: `<p>Começa no fim da string. Em cada passo encontra uma palavra (fim e início), escreve-a, e continua para a esquerda.</p>` },
      { title: 'Em código',
        body: `<pre>i = len - 1;
first = 1;
while (i &gt;= 0)
{
    while (i &gt;= 0 &amp;&amp; is_blank(s[i]))
        i--;
    end = i;
    while (i &gt;= 0 &amp;&amp; !is_blank(s[i]))
        i--;
    if (end &gt; i)
    {
        if (!first)
            write(1, " ", 1);
        write(1, &amp;s[i + 1], end - i);
        first = 0;
    }
}</pre>` },
    ],
  },
];
