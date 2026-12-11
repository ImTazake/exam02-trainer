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
    tests: [["See? It's easy to print the same thing"], [' this        time it      will     be    more complex  . '],
      ['No S* Sherlock...', 'nAw S* ShErLaWQ...'], [''], ['  '], ['\tum\t\tdois\t'], []],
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
    tests: [['42', '10'], ['42', '12'], ['14', '77'], ['17', '3'], [], ['100', '100'], ['1', '999'], ['2147483647', '7'], ['42']],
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
  {
    id: 'add_prime_sum',
    level: 3,
    kind: 'program',
    file: 'add_prime_sum.c',
    allowed: 'write, exit',
    subject: `
      <p>Recebe um inteiro positivo e mostra a <b>soma de todos os números primos</b> menores ou iguais a ele, seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, ou o número não for positivo, mostra <code>0\\n</code>.</p>
      <p>Só podes usar <code>write</code>: precisas do teu próprio <code>atoi</code> e de uma função para escrever números.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['5'], ['7'], [], ['1'], ['2'], ['100'], ['0'], ['-5'], ['3', '4']],
    ref: (args) => {
      const n = args.length === 1 ? parseInt(args[0], 10) || 0 : 0;
      let sum = 0;
      for (let i = 2; i <= n; i++) {
        let prime = true;
        for (let d = 2; d * d <= i; d++) if (i % d === 0) prime = false;
        if (prime) sum += i;
      }
      return `${sum}\n`;
    },
    steps: [
      { title: 'Três peças',
        body: `<ol><li>um <code>ft_atoi</code> simples para ler o número;</li><li>uma função <code>is_prime(n)</code>;</li><li>uma função <code>put_nbr(n)</code> para mostrar a soma com <code>write</code>.</li></ol>` },
      { title: 'is_prime',
        body: `<pre>int is_prime(int n)
{
    int d;

    if (n &lt; 2)
        return (0);
    d = 2;
    while (d * d &lt;= n)
    {
        if (n % d == 0)
            return (0);
        d++;
    }
    return (1);
}</pre>
<p>Basta testar divisores até à raiz quadrada (<code>d * d &lt;= n</code>).</p>` },
      { title: 'Somar e mostrar',
        body: `<pre>sum = 0;
if (argc == 2 &amp;&amp; (n = ft_atoi(argv[1])) &gt; 0)
{
    i = 2;
    while (i &lt;= n)
    {
        if (is_prime(i))
            sum += i;
        i++;
    }
}
put_nbr(sum);
write(1, "\\n", 1);</pre>` },
    ],
  },
  {
    id: 'expand_str',
    level: 3,
    kind: 'program',
    file: 'expand_str.c',
    allowed: 'write',
    subject: `
      <p>Como o <code>epur_str</code>, mas com <b>exatamente três espaços</b> entre as palavras. Sem espaços no início nem no fim, seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, ou não houver palavras, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [["See? It's easy to print the same thing"], [' this        time it      will     be    more complex  '],
      ['No S* Sherlock...', 'nAw S* ShErLaWQ...'], [''], ['  \t '], ['única'], ['\ta\tb\t'], []],
    ref: (args) => (args.length === 1 ? words(args[0]).join('   ') : '') + '\n',
    steps: [
      { title: 'Reaproveitar o epur_str',
        body: `<p>A lógica é a mesma: escreve cada palavra e, <b>antes</b> de cada palavra exceto a primeira, escreve o separador. Só muda o separador: <code>"   "</code> em vez de <code>" "</code>.</p>` },
      { title: 'Em código',
        body: `<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\\t')
        i++;
    if (!s[i])
        break;
    if (!first)
        write(1, "   ", 3);
    first = 0;
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\\t')
        write(1, &amp;s[i++], 1);
}</pre>` },
    ],
  },
  {
    id: 'ft_atoi_base',
    level: 3,
    kind: 'function',
    file: 'ft_atoi_base.c',
    allowed: '(nenhuma)',
    prototype: 'int\tft_atoi_base(const char *str, int str_base);',
    subject: `
      <p>Converte <code>str</code>, escrito na base <code>str_base</code> (2 a 16), num <code>int</code>.</p>
      <p>Os dígitos válidos são <code>0123456789abcdef</code>, cortados à base (base 4 → <code>0123</code>), e as maiúsculas também contam. Um <code>-</code> só é sinal se for o primeiro carácter. A leitura pára no primeiro carácter inválido.</p>`,
    starter: `int\tft_atoi_base(const char *str, int str_base)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
int ft_atoi_base(const char *str, int str_base);
int main(int argc, char **argv)
{
    if (argc < 3)
        return (0);
    printf("%d\\n", ft_atoi_base(argv[1], atoi(argv[2])));
    return (0);
}
`,
    tests: [['ff', '16'], ['-ff', '16'], ['12fdb3', '16'], ['12FDB3', '16'], ['101', '2'], ['777', '8'], ['42', '10'],
      ['0', '10'], ['123z', '16'], ['19', '8'], ['3210', '4']],
    ref: ([s, b]) => {
      const base = Number(b);
      let i = 0;
      let sign = 1;
      if (s[0] === '-') { sign = -1; i++; }
      let r = 0;
      for (; i < s.length; i++) {
        const v = parseInt(s[i], 16);
        if (Number.isNaN(v) || v >= base) break;
        r = r * base + v;
      }
      return `${r * sign || 0}\n`;
    },
    steps: [
      { title: 'Valor de cada dígito',
        body: `<pre>int digit_value(char c)
{
    if (c &gt;= '0' &amp;&amp; c &lt;= '9')
        return (c - '0');
    if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
        return (c - 'a' + 10);
    if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
        return (c - 'A' + 10);
    return (-1);
}</pre>` },
      { title: 'Sinal e conversão',
        body: `<p>É o mesmo que o <code>ft_atoi</code>, mas multiplicas por <code>str_base</code> em vez de 10 e paras quando o dígito não é válido <b>nesta base</b>.</p>
<pre>sign = 1;
if (*str == '-')
{
    sign = -1;
    str++;
}
result = 0;
while ((d = digit_value(*str)) != -1 &amp;&amp; d &lt; str_base)
{
    result = result * str_base + d;
    str++;
}
return (result * sign);</pre>` },
    ],
  },
  {
    id: 'ft_list_size',
    level: 3,
    kind: 'function',
    file: 'ft_list_size.c',
    allowed: '(nenhuma)',
    prototype: 'int\tft_list_size(t_list *begin_list);',
    subject: `
      <p>Devolve o número de elementos de uma lista ligada. Cada elemento aponta para o seguinte com <code>next</code>; o último tem <code>next == NULL</code>. Uma lista vazia é <code>NULL</code>.</p>
      <p>No exame tens de entregar também o <code>ft_list.h</code> com a estrutura do enunciado. Aqui ele já está no diretório (vê-o com <code>cat ft_list.h</code>); no teu ficheiro faz <code>#include "ft_list.h"</code>.</p>`,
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

int\tft_list_size(t_list *begin_list)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
#include "ft_list.h"
int ft_list_size(t_list *begin_list);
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
    printf("%d\\n", ft_list_size(list));
    return (0);
}
`,
    tests: [[], ['a'], ['a', 'b'], ['1', '2', '3', '4', '5'], ['x', 'y', 'z']],
    ref: (args) => `${args.length}\n`,
    steps: [
      { title: 'Percorrer a lista',
        body: `<p>Numa lista ligada não há índices: começas no primeiro elemento e segues o <code>next</code> até chegares a <code>NULL</code>.</p>` },
      { title: 'Em código',
        body: `<pre>#include "ft_list.h"

int ft_list_size(t_list *begin_list)
{
    int count;

    count = 0;
    while (begin_list)
    {
        count++;
        begin_list = begin_list-&gt;next;
    }
    return (count);
}</pre>
<p>Se a lista for vazia (<code>NULL</code>), o ciclo não corre e devolve 0.</p>` },
    ],
  },
  {
    id: 'ft_rrange',
    level: 3,
    kind: 'function',
    file: 'ft_rrange.c',
    allowed: 'malloc',
    prototype: 'int\t*ft_rrange(int start, int end);',
    subject: `
      <p>Como o <code>ft_range</code>, mas ao contrário: aloca e devolve um array com todos os inteiros de <code>end</code> até <code>start</code>, <b>incluindo os dois</b>.</p>
      <pre>int\t*ft_rrange(int start, int end);</pre>
      <p>Exemplos: (1, 3) → <code>3, 2, 1</code>; (0, -3) → <code>-3, -2, -1, 0</code>; (0, 0) → <code>0</code>.</p>`,
    starter: `#include <stdlib.h>

int\t*ft_rrange(int start, int end)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
int *ft_rrange(int start, int end);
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
    tab = ft_rrange(start, end);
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
      const s = Number(b);
      const e = Number(a);
      const out = [];
      for (let i = s; s <= e ? i <= e : i >= e; i += s <= e ? 1 : -1) out.push(i);
      return out.join(' ') + '\n';
    },
    steps: [
      { title: 'Tamanho do array',
        body: `<p>São <code>|end - start| + 1</code> números. Aloca <code>n * sizeof(int)</code>.</p>` },
      { title: 'Sentido',
        body: `<p>Começas em <code>end</code> e andas na direção de <code>start</code>.</p>
<pre>step = (end &lt;= start) ? 1 : -1;
i = 0;
while (i &lt; n)
{
    tab[i] = end;
    end += step;
    i++;
}</pre>` },
    ],
  },
  {
    id: 'hidenp',
    level: 3,
    kind: 'program',
    file: 'hidenp.c',
    allowed: 'write',
    subject: `
      <p>Recebe duas strings e mostra <code>1</code> se a 1.ª estiver "escondida" na 2.ª (todos os seus caracteres aparecem na 2.ª, pela mesma ordem, podendo haver outros pelo meio), ou <code>0</code> se não estiver. Seguido de <code>\\n</code>.</p>
      <p>A string vazia está escondida em qualquer string. Se o número de argumentos não for 2, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['fgex.;', "tyf34gdgf;'ektufjhgdgex.;.;rtjynur6"], ['abc', '2altrb53c.sse'], ['abc', 'btarc'], [],
      ['', 'abc'], ['', ''], ['a', ''], ['abc', 'abc'], ['abc']],
    ref: (args) => {
      if (args.length !== 2) return '\n';
      const [a, b] = args;
      let i = 0;
      for (const c of b) if (i < a.length && c === a[i]) i++;
      return `${i === a.length ? 1 : 0}\n`;
    },
    steps: [
      { title: 'É o wdmatch outra vez',
        body: `<p>A lógica é a mesma do <code>wdmatch</code>: um índice para cada string, e só avanças na 1.ª quando os caracteres coincidem. Muda apenas o que escreves no fim.</p>` },
      { title: 'Em código',
        body: `<pre>i = 0;
j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}
if (s1[i] == '\\0')
    write(1, "1", 1);
else
    write(1, "0", 1);</pre>
<p>Com <code>s1</code> vazia, <code>s1[0]</code> já é <code>'\\0'</code>, por isso escreve 1.</p>` },
    ],
  },
  {
    id: 'lcm',
    level: 3,
    kind: 'function',
    file: 'lcm.c',
    allowed: '(nenhuma)',
    prototype: 'unsigned int\tlcm(unsigned int a, unsigned int b);',
    subject: `
      <p>Devolve o <b>mínimo múltiplo comum</b> de <code>a</code> e <code>b</code>: o menor número positivo que é divisível pelos dois. Se algum for 0, devolve 0.</p>
      <p>Exemplo: <code>lcm(4, 6)</code> = 12.</p>`,
    starter: `unsigned int\tlcm(unsigned int a, unsigned int b)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
unsigned int lcm(unsigned int a, unsigned int b);
int main(int argc, char **argv)
{
    if (argc < 3)
        return (0);
    printf("%u\\n", lcm((unsigned int)atoi(argv[1]), (unsigned int)atoi(argv[2])));
    return (0);
}
`,
    tests: [['4', '6'], ['3', '5'], ['0', '7'], ['7', '0'], ['12', '12'], ['1', '9'], ['21', '6'], ['100', '75']],
    ref: ([a, b]) => {
      const x = Number(a);
      const y = Number(b);
      if (!x || !y) return '0\n';
      const g = (p, q) => (q ? g(q, p % q) : p);
      return `${(x / g(x, y)) * y}\n`;
    },
    steps: [
      { title: 'A forma simples',
        body: `<p>Começa no maior dos dois e vai subindo até encontrares um número divisível pelos dois.</p>
<pre>if (a == 0 || b == 0)
    return (0);
n = (a &gt; b) ? a : b;
while (n % a != 0 || n % b != 0)
    n++;
return (n);</pre>` },
      { title: 'Com o MDC (mais rápido)',
        body: `<p>Calcula o MDC como no <code>pgcd</code> (algoritmo de Euclides) e usa <code>a / mdc * b</code>. Dividir antes de multiplicar evita números demasiado grandes.</p>` },
    ],
  },
  {
    id: 'paramsum',
    level: 3,
    kind: 'program',
    file: 'paramsum.c',
    allowed: 'write',
    subject: `
      <p>Mostra quantos argumentos o programa recebeu, seguido de <code>\\n</code>. Sem argumentos, mostra <code>0</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['1', '2', '3', '5', '7', '24'], ['6', '12', '24'], [], [''], ['a'], Array.from({ length: 12 }, (_, i) => String(i))],
    ref: (args) => `${args.length}\n`,
    steps: [
      { title: 'O número está no argc',
        body: `<p><code>argc</code> conta também o nome do programa, por isso o número de argumentos é <code>argc - 1</code>. O trabalho todo é mostrar esse número só com <code>write</code>.</p>` },
      { title: 'Escrever um número',
        body: `<pre>void put_nbr(int n)
{
    char c;

    if (n &gt;= 10)
        put_nbr(n / 10);
    c = n % 10 + '0';
    write(1, &amp;c, 1);
}

int main(int argc, char **argv)
{
    (void)argv;
    put_nbr(argc - 1);
    write(1, "\\n", 1);
    return (0);
}</pre>
<p>O <code>(void)argv;</code> evita o erro de parâmetro não usado com <code>-Werror</code>. Repara no teste com 12 argumentos: o número tem dois dígitos.</p>` },
    ],
  },
  {
    id: 'print_hex',
    level: 3,
    kind: 'program',
    file: 'print_hex.c',
    allowed: 'write',
    subject: `
      <p>Recebe um número positivo (ou zero) em base 10 e mostra-o em <b>base 16</b>, com letras minúsculas, seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['10'], ['255'], ['5156454'], [], ['0'], ['16'], ['4096'], ['2147483647'], ['1', '2']],
    ref: (args) => (args.length === 1 ? Number(args[0]).toString(16) : '') + '\n',
    steps: [
      { title: 'Ler o número',
        body: `<p>Só tens <code>write</code>, por isso precisas de um <code>atoi</code> teu (só dígitos, sem sinal).</p>
<pre>n = 0;
while (*s &gt;= '0' &amp;&amp; *s &lt;= '9')
    n = n * 10 + (*s++ - '0');</pre>` },
      { title: 'Escrever em hexadecimal',
        body: `<p>É igual ao <code>put_nbr</code>, mas com 16 em vez de 10, e com uma tabela de dígitos:</p>
<pre>void print_hex(unsigned int n)
{
    char *digits = "0123456789abcdef";

    if (n &gt;= 16)
        print_hex(n / 16);
    write(1, &amp;digits[n % 16], 1);
}</pre>
<p>O <code>0</code> também tem de aparecer (testa <code>./a.out 0</code>).</p>` },
    ],
  },
  {
    id: 'rstr_capitalizer',
    level: 3,
    kind: 'program',
    file: 'rstr_capitalizer.c',
    allowed: 'write',
    subject: `
      <p>Para cada argumento, mostra-o numa linha com tudo em minúsculas, exceto a <b>última letra de cada palavra</b>, que fica em maiúscula.</p>
      <p>Na prática: uma letra fica maiúscula quando o carácter <b>a seguir</b> é um espaço, um tab ou o fim da string (repara em <code>Okay,</code> → <code>okay,</code>). Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [[], ['a FiRSt LiTTlE TESt'],
      ['SecONd teST A LITtle BiT   Moar comPLEX', '   But... This iS not THAT COMPLEX', '     Okay, this is the last 1239809147801 but not    the least    t'],
      ['HELLO\tWORLD'], [''], ['x']],
    ref: (args) => {
      if (!args.length) return '\n';
      return args.map((s) => [...s].map((c, i) => {
        const lower = /[A-Z]/.test(c) ? c.toLowerCase() : c;
        const end = i + 1 >= s.length || s[i + 1] === ' ' || s[i + 1] === '\t';
        return /[a-z]/.test(lower) && end ? lower.toUpperCase() : lower;
      }).join('') + '\n').join('');
    },
    steps: [
      { title: 'Uma linha por argumento',
        body: `<p>Percorre <code>argv[1]</code> até <code>argv[argc - 1]</code>; cada um dá uma linha. Se <code>argc == 1</code>, escreve só <code>\\n</code>.</p>` },
      { title: 'Decidir cada carácter',
        body: `<pre>c = s[i];
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c += 32;                               /* tudo em minúsculas */
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
    &amp;&amp; (s[i + 1] == ' ' || s[i + 1] == '\\t' || s[i + 1] == '\\0'))
    c -= 32;                               /* última letra: maiúscula */
write(1, &amp;c, 1);</pre>` },
    ],
  },
  {
    id: 'str_capitalizer',
    level: 3,
    kind: 'program',
    file: 'str_capitalizer.c',
    allowed: 'write',
    subject: `
      <p>Para cada argumento, mostra-o numa linha com a <b>primeira letra de cada palavra</b> em maiúscula e o resto em minúsculas.</p>
      <p>Uma letra fica maiúscula quando o carácter <b>anterior</b> é um espaço, um tab ou o início da string. Se a palavra começar por outra coisa (<code>__SecONd</code>), fica toda em minúsculas. Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [[], ['a FiRSt LiTTlE TESt'],
      ['__SecONd teST A LITtle BiT   Moar comPLEX', '   But... This iS not THAT COMPLEX', '     Okay, this is the last 1239809147801 but not    the least    t'],
      ['HELLO\tWORLD'], [''], ['x']],
    ref: (args) => {
      if (!args.length) return '\n';
      return args.map((s) => [...s].map((c, i) => {
        const lower = /[A-Z]/.test(c) ? c.toLowerCase() : c;
        const start = i === 0 || s[i - 1] === ' ' || s[i - 1] === '\t';
        return /[a-z]/.test(lower) && start ? lower.toUpperCase() : lower;
      }).join('') + '\n').join('');
    },
    steps: [
      { title: 'Uma linha por argumento',
        body: `<p>Percorre <code>argv[1]</code> até <code>argv[argc - 1]</code>; cada um dá uma linha. Se <code>argc == 1</code>, escreve só <code>\\n</code>.</p>` },
      { title: 'Decidir cada carácter',
        body: `<pre>c = s[i];
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c += 32;                               /* tudo em minúsculas */
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
    &amp;&amp; (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\\t'))
    c -= 32;                               /* início de palavra */
write(1, &amp;c, 1);</pre>
<p>É o espelho do <code>rstr_capitalizer</code>: olhas para o carácter de trás em vez do da frente.</p>` },
    ],
  },
  {
    id: 'tab_mult',
    level: 3,
    kind: 'program',
    file: 'tab_mult.c',
    allowed: 'write',
    subject: `
      <p>Mostra a tabuada de um número, de 1 a 9, no formato <code>1 x 9 = 9</code>, uma linha de cada vez.</p>
      <p>O número é sempre positivo e cabe num <code>int</code> (mesmo multiplicado por 9). Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['9'], ['19'], [], ['1'], ['10'], ['238609294']],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      const n = Number(args[0]);
      return Array.from({ length: 9 }, (_, i) => `${i + 1} x ${n} = ${(i + 1) * n}\n`).join('');
    },
    steps: [
      { title: 'Peças',
        body: `<p>Precisas de um <code>atoi</code> simples (só dígitos) e de um <code>put_nbr</code> que escreva números com <code>write</code>.</p>` },
      { title: 'O ciclo',
        body: `<pre>n = ft_atoi(argv[1]);
i = 1;
while (i &lt;= 9)
{
    put_nbr(i);
    write(1, " x ", 3);
    put_nbr(n);
    write(1, " = ", 3);
    put_nbr(i * n);
    write(1, "\\n", 1);
    i++;
}</pre>` },
    ],
  },
];
