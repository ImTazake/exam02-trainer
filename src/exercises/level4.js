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
#include <stdlib.h>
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
        free(tab[i]);
        i++;
    }
    printf("NULL\\n");
    free(tab);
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
    tests: [["You hate people! But I love gatherings. Isn't it ironic?"], ['abcdefghijklm'], ['Wingardium Leviosa'], [],
      ['the rat ate the cheese'], ['a b'], ['a', 'b']],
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
  {
    id: 'flood_fill',
    level: 4,
    kind: 'function',
    file: 'flood_fill.c',
    allowed: '(nenhuma)',
    prototype: 'void\tflood_fill(char **tab, t_point size, t_point begin);',
    subject: `
      <p>Recebe uma grelha de caracteres (<code>tab[y][x]</code>), o seu tamanho e um ponto inicial. Substitui por <code>'F'</code> toda a <b>zona</b> do ponto inicial: todas as casas com o mesmo carácter ligadas na horizontal ou vertical (não na diagonal).</p>
      <p>No exame entregas também o <code>flood_fill.h</code> com o <code>t_point</code>. Aqui ele já está no diretório; faz <code>#include "flood_fill.h"</code>.</p>
      <p>O teste passa o ponto inicial e as linhas da grelha, e mostra a grelha depois da tua função.</p>`,
    extraFiles: {
      'flood_fill.h': `#ifndef FLOOD_FILL_H
# define FLOOD_FILL_H

typedef struct s_point
{
\tint\tx;
\tint\ty;
}\tt_point;

void\tflood_fill(char **tab, t_point size, t_point begin);

#endif
`,
    },
    starter: `#include "flood_fill.h"

void\tflood_fill(char **tab, t_point size, t_point begin)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "flood_fill.h"
/* usage: ./a.out x y linha1 linha2 ... */
int main(int argc, char **argv)
{
    t_point size;
    t_point begin;
    char **tab;
    int i;

    if (argc < 4)
        return (0);
    begin.x = atoi(argv[1]);
    begin.y = atoi(argv[2]);
    size.y = argc - 3;
    size.x = strlen(argv[3]);
    tab = malloc(sizeof(char *) * size.y);
    i = 0;
    while (i < size.y)
    {
        tab[i] = strdup(argv[i + 3]);
        i++;
    }
    flood_fill(tab, size, begin);
    i = 0;
    while (i < size.y)
        printf("%s\\n", tab[i++]);
    return (0);
}
`,
    tests: [
      ['7', '4', '11111111', '10001001', '10010001', '10110001', '11100001'],
      ['1', '1', '11111111', '10001001', '10010001', '10110001', '11100001'],
      ['0', '0', 'aaaa', 'abba', 'aaaa'],
      ['1', '1', 'aaaa', 'abba', 'aaaa'],
      ['2', '0', '0101', '1010', '0101'],
      ['0', '0', 'x'],
      ['3', '2', '0000000000', '0111111110', '0100000010', '0111111110', '0000000000'],
    ],
    ref: ([x, y, ...rows]) => {
      const g = rows.map((r) => [...r]);
      const c = g[Number(y)][Number(x)];
      const stack = [[Number(x), Number(y)]];
      while (stack.length) {
        const [i, j] = stack.pop();
        if (j < 0 || j >= g.length || i < 0 || i >= g[0].length || g[j][i] !== c || c === 'F') continue;
        g[j][i] = 'F';
        stack.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
      }
      return g.map((r) => r.join('') + '\n').join('');
    },
    steps: [
      { title: 'Recursão',
        body: `<p>Guarda o carácter do ponto inicial. Depois, uma função recursiva pinta uma casa e chama-se a si própria para as 4 vizinhas. Pára quando sai da grelha ou encontra um carácter diferente.</p>` },
      { title: 'Em código',
        body: `<pre>static void fill(char **tab, t_point size, int x, int y, char c)
{
    if (x &lt; 0 || y &lt; 0 || x &gt;= size.x || y &gt;= size.y)
        return;
    if (tab[y][x] != c)
        return;
    tab[y][x] = 'F';
    fill(tab, size, x + 1, y, c);
    fill(tab, size, x - 1, y, c);
    fill(tab, size, x, y + 1, c);
    fill(tab, size, x, y - 1, c);
}

void flood_fill(char **tab, t_point size, t_point begin)
{
    fill(tab, size, begin.x, begin.y, tab[begin.y][begin.x]);
}</pre>
<p>Repara: a grelha é <code>tab[y][x]</code> (linha primeiro). Trocar <code>x</code> e <code>y</code> é o erro mais comum.</p>` },
    ],
  },
  {
    id: 'fprime',
    level: 4,
    kind: 'program',
    file: 'fprime.c',
    allowed: 'printf, atoi',
    subject: `
      <p>Recebe um inteiro positivo e mostra os seus <b>fatores primos</b> por ordem crescente, separados por <code>*</code>, seguidos de <code>\\n</code>. Exemplo: <code>42</code> → <code>2*3*7</code>. O <code>1</code> mostra <code>1</code>.</p>
      <p>Se o número de argumentos não for 1, mostra só <code>\\n</code>.</p>`,
    starter: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\t
\treturn (0);
}
`,
    tests: [['225225'], ['8333325'], ['9539'], ['804577'], ['42'], ['1'], [], ['42', '21'], ['2'], ['1024'], ['999983']],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      let n = Number(args[0]);
      if (n === 1) return '1\n';
      const out = [];
      for (let f = 2; n > 1;) {
        if (n % f === 0) { out.push(f); n /= f; } else f++;
      }
      return out.join('*') + '\n';
    },
    steps: [
      { title: 'Dividir enquanto der',
        body: `<p>Começa com o divisor 2. Enquanto o número for divisível, mostra o divisor e divide. Quando deixar de ser, passa ao divisor seguinte. Como começas pelos pequenos, só encontras primos.</p>` },
      { title: 'Em código',
        body: `<pre>n = atoi(argv[1]);
if (n == 1)
    printf("1");
f = 2;
first = 1;
while (n &gt; 1)
{
    if (n % f == 0)
    {
        if (!first)
            printf("*");
        printf("%d", f);
        first = 0;
        n /= f;
    }
    else
        f++;
}
printf("\\n");</pre>
<p>Com números primos muito grandes isto fica lento; podes parar quando <code>f * f &gt; n</code> e mostrar o <code>n</code> que sobra (é primo).</p>` },
    ],
  },
  {
    id: 'ft_list_foreach',
    level: 4,
    kind: 'function',
    file: 'ft_list_foreach.c',
    allowed: '(nenhuma)',
    prototype: 'void\tft_list_foreach(t_list *begin_list, void (*f)(void *));',
    subject: `
      <p>Percorre a lista e chama a função <code>f</code> com o <code>data</code> de cada elemento, pela ordem da lista: <code>(*f)(elemento-&gt;data);</code></p>
      <p>No exame entregas também o <code>ft_list.h</code>. Aqui ele já está no diretório; faz <code>#include "ft_list.h"</code>.</p>`,
    extraFiles: {
      'ft_list.h': `#ifndef FT_LIST_H
# define FT_LIST_H

typedef struct s_list
{
\tstruct s_list\t*next;
\tvoid\t\t\t*data;
}\tt_list;

#endif
`,
    },
    starter: `#include "ft_list.h"

void\tft_list_foreach(t_list *begin_list, void (*f)(void *))
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
#include "ft_list.h"
void ft_list_foreach(t_list *begin_list, void (*f)(void *));
void show(void *data)
{
    printf("[%s]\\n", (char *)data);
}
int main(int argc, char **argv)
{
    t_list *list;
    t_list *node;
    int i;

    list = NULL;
    i = argc - 1;
    while (i >= 1)
    {
        node = malloc(sizeof(t_list));
        node->data = argv[i];
        node->next = list;
        list = node;
        i--;
    }
    ft_list_foreach(list, &show);
    printf("fim\\n");
    return (0);
}
`,
    tests: [['a', 'b', 'c'], [], ['único'], ['1', '2', '3', '4', '5']],
    ref: (args) => args.map((a) => `[${a}]\n`).join('') + 'fim\n',
    steps: [
      { title: 'Ponteiros para funções',
        body: `<p><code>void (*f)(void *)</code> é um ponteiro para uma função que recebe um <code>void *</code> e não devolve nada. Chamas a função com <code>(*f)(x)</code> (ou só <code>f(x)</code>).</p>` },
      { title: 'Em código',
        body: `<pre>void ft_list_foreach(t_list *begin_list, void (*f)(void *))
{
    while (begin_list)
    {
        (*f)(begin_list-&gt;data);
        begin_list = begin_list-&gt;next;
    }
}</pre>
<p>É o mesmo percurso do <code>ft_list_size</code>; em vez de contar, chamas <code>f</code>.</p>` },
    ],
  },
  {
    id: 'ft_list_remove_if',
    level: 4,
    kind: 'function',
    file: 'ft_list_remove_if.c',
    allowed: 'free',
    prototype: 'void\tft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)());',
    subject: `
      <p>Remove da lista <b>todos</b> os elementos cujo <code>data</code> é "igual" a <code>data_ref</code>, ou seja, quando <code>cmp(elemento-&gt;data, data_ref) == 0</code>. Liberta com <code>free</code> cada elemento removido.</p>
      <p>Recebes <code>t_list **</code> porque o primeiro elemento também pode ser removido, e aí o início da lista muda. O <code>ft_list.h</code> já está no diretório.</p>
      <p>O teste usa <code>strcmp</code> como <code>cmp</code>: o 1.º argumento é o valor a remover e os outros formam a lista.</p>`,
    extraFiles: {
      'ft_list.h': `#ifndef FT_LIST_H
# define FT_LIST_H

typedef struct s_list
{
\tstruct s_list\t*next;
\tvoid\t\t\t*data;
}\tt_list;

#endif
`,
    },
    starter: `#include <stdlib.h>
#include "ft_list.h"

void\tft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)())
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ft_list.h"
void ft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)());
/* usage: ./a.out remover elem1 elem2 ... */
int main(int argc, char **argv)
{
    t_list *list;
    t_list *node;
    int i;

    if (argc < 2)
        return (0);
    list = NULL;
    i = argc - 1;
    while (i >= 2)
    {
        node = malloc(sizeof(t_list));
        node->data = argv[i];
        node->next = list;
        list = node;
        i--;
    }
    ft_list_remove_if(&list, argv[1], &strcmp);
    while (list)
    {
        printf("[%s]", (char *)list->data);
        node = list;
        list = list->next;
        free(node);
    }
    printf(" NULL\\n");
    return (0);
}
`,
    tests: [['b', 'a', 'b', 'c'], ['a', 'a', 'b', 'c'], ['c', 'a', 'b', 'c'], ['x', 'x', 'x', 'x'], ['a', 'a', 'a', 'b', 'a', 'a'],
      ['z', 'a', 'b'], ['a'], ['b', 'a', 'b', 'b', 'c', 'b']],
    ref: ([ref, ...list]) => list.filter((d) => d !== ref).map((d) => `[${d}]`).join('') + ' NULL\n',
    steps: [
      { title: 'Porquê t_list **',
        body: `<p>Se o primeiro elemento tiver de sair, quem chamou a função tem de passar a apontar para o segundo. Por isso recebes o endereço do ponteiro do início (<code>begin_list</code>) e podes mudá-lo com <code>*begin_list = ...</code>.</p>` },
      { title: 'Percorrer com um ponteiro para o ponteiro',
        body: `<p>O truque: <code>cur</code> aponta para o <b>ponteiro</b> que leva ao elemento atual (primeiro <code>begin_list</code>, depois o <code>next</code> do anterior). Remover é só redirecionar esse ponteiro.</p>
<pre>t_list **cur;
t_list *tmp;

cur = begin_list;
while (*cur)
{
    if ((*cmp)((*cur)-&gt;data, data_ref) == 0)
    {
        tmp = *cur;
        *cur = tmp-&gt;next;     /* salta o elemento */
        free(tmp);
    }
    else
        cur = &amp;(*cur)-&gt;next;
}</pre>
<p>Repara que, depois de remover, <b>não</b> avanças: o novo <code>*cur</code> também tem de ser verificado (elementos seguidos iguais).</p>` },
    ],
  },
  {
    id: 'options',
    level: 4,
    kind: 'program',
    file: 'options.c',
    allowed: 'write',
    subject: `
      <p>Cada argumento que começa por <code>-</code> traz opções: letras de <code>a</code> a <code>z</code>. Cada letra liga um bit de um <code>int</code> (<code>a</code> é o bit 0, <code>b</code> o bit 1, …, <code>z</code> o bit 25). No fim, mostra os 32 bits em 4 grupos de 8 separados por espaços, seguidos de <code>\\n</code>.</p>
      <p>Sem argumentos, ou se aparecer a opção <code>h</code>, mostra <code>options: abcdefghijklmnopqrstuvwxyz</code>. Um carácter que não seja letra minúscula mostra <code>Invalid Option</code>. Nestes dois casos o programa pára no primeiro que encontrar, pela ordem dos argumentos.</p>
      <p>No exame podes entregar vários ficheiros (<code>*.c *.h</code>); aqui basta o <code>options.c</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [[], ['-abc', '-ijk'], ['-z'], ['-abc', '-hijk'], ['-%'], ['-a', 'b', '-c'], ['-ab', '-%h'], ['-h', '-%'],
      ['-abcdefgijklmnopqrstuvwxyz'], ['-A'], ['-aa', '-a']],
    ref: (args) => {
      const usage = 'options: abcdefghijklmnopqrstuvwxyz\n';
      if (!args.length) return usage;
      let bits = 0;
      for (const a of args) {
        if (a[0] !== '-') continue;
        for (const c of a.slice(1)) {
          if (c < 'a' || c > 'z') return 'Invalid Option\n';
          if (c === 'h') return usage;
          bits |= 1 << (c.charCodeAt(0) - 97);
        }
      }
      const s = (bits >>> 0).toString(2).padStart(32, '0');
      return `${s.slice(0, 8)} ${s.slice(8, 16)} ${s.slice(16, 24)} ${s.slice(24)}\n`;
    },
    steps: [
      { title: 'Ligar os bits',
        body: `<p>Para cada letra <code>c</code> de cada opção, liga o bit <code>c - 'a'</code>:</p>
<pre>opts |= 1 &lt;&lt; (c - 'a');</pre>
<p>Antes disso, verifica os casos especiais: se não for uma letra minúscula, escreve <code>Invalid Option</code> e termina; se for <code>h</code>, escreve o uso e termina.</p>` },
      { title: 'Mostrar os 32 bits',
        body: `<pre>i = 31;
while (i &gt;= 0)
{
    if ((opts &gt;&gt; i) &amp; 1)
        write(1, "1", 1);
    else
        write(1, "0", 1);
    if (i % 8 == 0 &amp;&amp; i != 0)
        write(1, " ", 1);
    i--;
}
write(1, "\\n", 1);</pre>
<p>Usa um <code>unsigned int</code> para <code>opts</code>.</p>` },
    ],
  },
  {
    id: 'rostring',
    level: 4,
    kind: 'program',
    file: 'rostring.c',
    allowed: 'write, malloc, free',
    subject: `
      <p>Mostra as palavras do 1.º argumento com a <b>primeira palavra passada para o fim</b>, separadas por um só espaço, seguidas de <code>\\n</code>.</p>
      <p>Se houver mais argumentos, só o 1.º conta. Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['abc   '], ['Que la      lumiere soit et la lumiere fut'], ['     AkjhZ zLKIJz , 23y'], ['first', '2', '11000000'], [],
      [''], ['   '], ['um\tdois\ttres']],
    ref: (args) => {
      if (!args.length) return '\n';
      const w = words(args[0]);
      return (w.length ? [...w.slice(1), w[0]].join(' ') : '') + '\n';
    },
    steps: [
      { title: 'Guardar a primeira palavra',
        body: `<p>Salta os espaços iniciais e guarda onde começa e acaba a primeira palavra (<code>start</code> e <code>end</code>). Não a escrevas ainda.</p>` },
      { title: 'Escrever o resto e depois a primeira',
        body: `<p>Escreve as outras palavras como no <code>epur_str</code> (um espaço antes de cada uma, menos a primeira que escreves). No fim, escreve a primeira palavra, com um espaço antes se já escreveste alguma.</p>
<pre>if (end &gt; start)
{
    if (wrote_any)
        write(1, " ", 1);
    write(1, &amp;s[start], end - start);
}
write(1, "\\n", 1);</pre>` },
    ],
  },
  {
    id: 'sort_int_tab',
    level: 4,
    kind: 'function',
    file: 'sort_int_tab.c',
    allowed: '(nenhuma)',
    prototype: 'void\tsort_int_tab(int *tab, unsigned int size);',
    subject: `
      <p>Ordena o array <code>tab</code> (com <code>size</code> elementos) por ordem <b>crescente</b>, no próprio array. Os valores repetidos mantêm-se.</p>`,
    starter: `void\tsort_int_tab(int *tab, unsigned int size)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
void sort_int_tab(int *tab, unsigned int size);
int main(int argc, char **argv)
{
    int tab[64];
    int n;
    int i;

    n = 0;
    while (n + 1 < argc && n < 64)
    {
        tab[n] = atoi(argv[n + 1]);
        n++;
    }
    sort_int_tab(tab, n);
    i = 0;
    while (i < n)
    {
        printf("%d ", tab[i]);
        i++;
    }
    printf("|\\n");
    return (0);
}
`,
    tests: [['3', '1', '2'], ['5', '4', '3', '2', '1'], ['1', '2', '3'], ['42'], [], ['2', '2', '1', '1'],
      ['-5', '10', '0', '-2147483648', '2147483647'], ['7', '7', '7']],
    ref: (args) => args.map(Number).sort((a, b) => a - b).map((n) => `${n} `).join('') + '|\n',
    steps: [
      { title: 'Bubble sort',
        body: `<p>Percorre o array e troca cada par vizinho que esteja fora de ordem. Depois de uma passagem, o maior está no fim. Repete até não haver trocas.</p>` },
      { title: 'Em código',
        body: `<pre>i = 0;
while (i + 1 &lt; size)
{
    if (tab[i] &gt; tab[i + 1])
    {
        tmp = tab[i];
        tab[i] = tab[i + 1];
        tab[i + 1] = tmp;
        i = 0;              /* recomeça do início */
    }
    else
        i++;
}</pre>
<p>Usa <code>i + 1 &lt; size</code> e não <code>i &lt; size - 1</code>: com <code>size == 0</code> (unsigned), <code>size - 1</code> dá um número enorme.</p>` },
    ],
  },
  {
    id: 'sort_list',
    level: 4,
    kind: 'function',
    file: 'sort_list.c',
    allowed: '(nenhuma)',
    prototype: 't_list\t*sort_list(t_list *lst, int (*cmp)(int, int));',
    subject: `
      <p>Ordena a lista ligada usando <code>cmp</code> para decidir a ordem, e devolve o primeiro elemento. <code>cmp(a, b)</code> devolve diferente de 0 quando <code>a</code> e <code>b</code> estão na ordem certa. Os repetidos mantêm-se.</p>
      <p>O <code>list.h</code> é dado (no exame também; não o entregas). Aqui está no diretório: vê-o com <code>cat list.h</code>. Repara que aqui o <code>data</code> é um <code>int</code>.</p>
      <p>O teste: o 1.º argumento é <code>asc</code> ou <code>desc</code>, e os outros são os números da lista.</p>`,
    extraFiles: {
      'list.h': `#ifndef LIST_H
# define LIST_H

typedef struct s_list t_list;

struct s_list
{
\tint\t\tdata;
\tt_list\t*next;
};

#endif
`,
    },
    starter: `#include "list.h"

t_list\t*sort_list(t_list *lst, int (*cmp)(int, int))
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "list.h"
t_list *sort_list(t_list *lst, int (*cmp)(int, int));
int ascending(int a, int b) { return (a <= b); }
int descending(int a, int b) { return (a >= b); }
/* usage: ./a.out asc|desc n1 n2 ... */
int main(int argc, char **argv)
{
    t_list *list;
    t_list *node;
    int i;

    if (argc < 2)
        return (0);
    list = NULL;
    i = argc - 1;
    while (i >= 2)
    {
        node = malloc(sizeof(t_list));
        node->data = atoi(argv[i]);
        node->next = list;
        list = node;
        i--;
    }
    list = sort_list(list, strcmp(argv[1], "desc") == 0 ? &descending : &ascending);
    while (list)
    {
        printf("%d -> ", list->data);
        list = list->next;
    }
    printf("NULL\\n");
    return (0);
}
`,
    tests: [['asc', '3', '1', '2'], ['asc', '5', '4', '3', '2', '1'], ['desc', '1', '5', '3'], ['asc', '42'], ['asc'],
      ['asc', '2', '1', '2', '1'], ['desc', '-3', '0', '-3', '7'], ['asc', '1', '2', '3']],
    ref: ([mode, ...nums]) => nums.map(Number).sort((a, b) => (mode === 'desc' ? b - a : a - b))
      .map((n) => `${n} -> `).join('') + 'NULL\n',
    steps: [
      { title: 'Trocar os dados, não os nós',
        body: `<p>A forma mais simples é a do <code>sort_int_tab</code>: compara cada elemento com o seguinte e, se não estiverem na ordem certa (<code>cmp(a, b) == 0</code>), troca os <b>valores</b> <code>data</code>. Assim o primeiro nó continua a ser o primeiro e podes devolver <code>lst</code>.</p>` },
      { title: 'Em código',
        body: `<pre>t_list *cur;
int tmp;

cur = lst;
while (cur &amp;&amp; cur-&gt;next)
{
    if (!cmp(cur-&gt;data, cur-&gt;next-&gt;data))
    {
        tmp = cur-&gt;data;
        cur-&gt;data = cur-&gt;next-&gt;data;
        cur-&gt;next-&gt;data = tmp;
        cur = lst;          /* recomeça do início */
    }
    else
        cur = cur-&gt;next;
}
return (lst);</pre>` },
    ],
  },
];
