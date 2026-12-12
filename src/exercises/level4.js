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
    // the subject does not say which wins when both appear; the tests follow argument order
    siteNote: {
      pt: 'O enunciado não diz o que acontece se aparecerem o <code>h</code> e uma opção inválida. Aqui lê-se pela ordem dos argumentos e ganha o primeiro: <code>./options -h -%</code> mostra o uso e <code>./options -% -h</code> mostra <code>Invalid Option</code>.',
      en: "The subject doesn't say what happens when both <code>h</code> and an invalid option appear. Here the arguments are read in order and the first one wins: <code>./options -h -%</code> prints the usage and <code>./options -% -h</code> prints <code>Invalid Option</code>.",
    },
    tests: [[], ['-abc', '-ijk'], ['-z'], ['-abc', '-hijk'], ['-%'], ['-a', 'b', '-c'], ['-ab', '-%h'], ['-h', '-%'], ['-%', '-h'],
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
  },
];
