// Level 1 exercises. See ./index.js for the format.
import { isBlank, PROGRAM_STARTER, mapLetters } from './util.js';

export default [
  {
    id: 'first_word',
    level: 1,
    kind: 'program',
    file: 'first_word.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e mostra a <b>primeira palavra</b>, seguida de <code>\\n</code>.</p>
      <p>Uma palavra é uma sequência de caracteres separada por espaços ou tabs, ou pelo início/fim da string.</p>
      <p>Se o número de argumentos não for 1, o programa mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./first_word "  hello world" | cat -e
hello$
$&gt; ./first_word | cat -e
$</pre>`,
    starter: `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\t
\treturn (0);
}
`,
    tests: [
      ['FOR PONY'], ['this        ...    is sparta, then again, maybe    not'], ['   '], ['a', 'b'],
      ['  lorem,ipsum  '], ['\t tab e espaço'], ['única'], [''], [], ['  um\tdois'],
    ],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      const s = args[0];
      let i = 0;
      while (i < s.length && isBlank(s[i])) i++;
      let w = '';
      while (i < s.length && !isBlank(s[i])) w += s[i++];
      return w + '\n';
    },
  },
  {
    id: 'fizzbuzz',
    level: 1,
    kind: 'program',
    file: 'fizzbuzz.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que mostra os números de 1 a 100, um por linha.</p>
      <p>Nos múltiplos de 3 mostra <code>fizz</code> em vez do número, nos múltiplos de 5 mostra <code>buzz</code>, e nos múltiplos de 3 e de 5 mostra <code>fizzbuzz</code>.</p>
      <pre>$&gt; ./fizzbuzz
1
2
fizz
4
buzz
...
14
fizzbuzz
...</pre>`,
    starter: `#include <unistd.h>

int\tmain(void)
{
\t
\treturn (0);
}
`,
    tests: [[], ['ignora', 'args']],
    ref: () => {
      let s = '';
      for (let i = 1; i <= 100; i++) {
        s += (i % 15 === 0 ? 'fizzbuzz' : i % 3 === 0 ? 'fizz' : i % 5 === 0 ? 'buzz' : String(i)) + '\n';
      }
      return s;
    },
  },
  {
    id: 'ft_strlen',
    level: 1,
    kind: 'function',
    file: 'ft_strlen.c',
    allowed: '(nenhuma)',
    prototype: 'int\tft_strlen(char *str);',
    subject: `
      <p>Escreve uma função que devolve o número de caracteres de uma string (sem contar o <code>'\\0'</code>).</p>
      <pre>int\tft_strlen(char *str);</pre>
      <p>Entrega só a função; não incluas <code>main</code>. Para testares no terminal, podes criar um <code>main.c</code> teu.</p>`,
    starter: `int\tft_strlen(char *str)
{
\t
}
`,
    testMain: `#include <stdio.h>
int ft_strlen(char *str);
int main(int argc, char **argv)
{
    if (argc > 1)
        printf("%d\\n", ft_strlen(argv[1]));
    return (0);
}
`,
    tests: [['hello'], [''], ['42 Lisboa'], ['a'], ['uma string bem mais comprida que as outras']],
    ref: (args) => `${new TextEncoder().encode(args[0]).length}\n`,
  },
  {
    id: 'ft_putstr',
    level: 1,
    kind: 'function',
    file: 'ft_putstr.c',
    allowed: 'write',
    prototype: 'void\tft_putstr(char *str);',
    subject: `
      <p>Escreve uma função que mostra uma string na saída padrão.</p>
      <pre>void\tft_putstr(char *str);</pre>
      <p>Entrega só a função, sem <code>main</code>.</p>`,
    starter: `#include <unistd.h>

void\tft_putstr(char *str)
{
\t
}
`,
    testMain: `#include <unistd.h>
void ft_putstr(char *str);
int main(int argc, char **argv)
{
    if (argc > 1)
        ft_putstr(argv[1]);
    write(1, "\\n", 1);
    return (0);
}
`,
    tests: [['hello'], [''], ['42 Lisboa'], ['  com espaços  '], ['a']],
    ref: (args) => `${args[0]}\n`,
  },
  {
    id: 'ft_strcpy',
    level: 1,
    kind: 'function',
    file: 'ft_strcpy.c',
    allowed: '(nenhuma)',
    prototype: 'char\t*ft_strcpy(char *s1, char *s2);',
    subject: `
      <p>Reproduz o comportamento de <code>strcpy</code>: copia a string <code>s2</code> (incluindo o <code>'\\0'</code>) para <code>s1</code> e devolve <code>s1</code>.</p>
      <pre>char\t*ft_strcpy(char *s1, char *s2);</pre>`,
    starter: `char\t*ft_strcpy(char *s1, char *s2)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <string.h>
char *ft_strcpy(char *s1, char *s2);
int main(int argc, char **argv)
{
    char buf[1024];
    char *ret;

    if (argc < 2)
        return (0);
    memset(buf, 'X', sizeof(buf));
    ret = ft_strcpy(buf, argv[1]);
    printf("%s|%s\\n", buf, ret == buf ? "ok" : "retorno errado");
    return (0);
}
`,
    tests: [['hello'], [''], ['42 Lisboa'], ['uma frase maior com espaços']],
    ref: (args) => `${args[0]}|ok\n`,
  },
  {
    id: 'ft_swap',
    level: 1,
    kind: 'function',
    file: 'ft_swap.c',
    allowed: '(nenhuma)',
    prototype: 'void\tft_swap(int *a, int *b);',
    subject: `
      <p>Escreve uma função que troca os valores de dois inteiros, recebidos por endereço.</p>
      <pre>void\tft_swap(int *a, int *b);</pre>`,
    starter: `void\tft_swap(int *a, int *b)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
void ft_swap(int *a, int *b);
int main(int argc, char **argv)
{
    int a;
    int b;

    if (argc < 3)
        return (0);
    a = atoi(argv[1]);
    b = atoi(argv[2]);
    ft_swap(&a, &b);
    printf("%d %d\\n", a, b);
    return (0);
}
`,
    tests: [['1', '2'], ['42', '-42'], ['0', '0'], ['2147483647', '-2147483648']],
    ref: (args) => `${args[1]} ${args[0]}\n`,
  },
  {
    id: 'repeat_alpha',
    level: 1,
    kind: 'program',
    file: 'repeat_alpha.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e a mostra repetindo cada letra tantas vezes quanto a sua posição no alfabeto (<code>a</code> = 1, <code>b</code> = 2, …), seguida de <code>\\n</code>.</p>
      <p>As maiúsculas contam da mesma forma (<code>A</code> = 1). Os outros caracteres aparecem uma vez.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./repeat_alpha "abc" | cat -e
abbccc$
$&gt; ./repeat_alpha "A-b" | cat -e
A-bb$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['abc'], ['Alex.'], ['abacadaba 42!'], [], [''], ['A-b'], ['Zz!'], ['a', 'b']],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      return args[0].replace(/[a-zA-Z]/g, (c) => c.repeat(c.toLowerCase().charCodeAt(0) - 96)) + '\n';
    },
  },
  {
    id: 'rev_print',
    level: 1,
    kind: 'program',
    file: 'rev_print.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e a mostra ao contrário, seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./rev_print "hello" | cat -e
olleh$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['zaz'], ['dub0 a POIL'], [], ['hello'], ['a'], [''], ['a', 'b']],
    ref: (args) => (args.length === 1 ? [...args[0]].reverse().join('') : '') + '\n',
  },
  {
    id: 'rot_13',
    level: 1,
    kind: 'program',
    file: 'rot_13.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e a mostra com cada letra substituída pela letra 13 posições à frente no alfabeto (<code>z</code> volta a <code>a</code>), seguida de <code>\\n</code>. Maiúsculas continuam maiúsculas; o resto não muda.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./rot_13 "abc XYZ" | cat -e
nop KLM$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['abc'], ['My horse is Amazing.'], ['AkjhZ zLKIJz , 23y '], [], [''], ['nopqrstuvwxyz'], ['a', 'b']],
    ref: (args) => (args.length === 1 ? mapLetters(args[0], (i) => (i + 13) % 26) : '') + '\n',
  },
  {
    id: 'rotone',
    level: 1,
    kind: 'program',
    file: 'rotone.c',
    allowed: 'write',
    subject: `
      <p>Como o <code>rot_13</code>, mas cada letra passa para a <b>seguinte</b> (<code>a</code> → <code>b</code>, <code>z</code> → <code>a</code>). Seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./rotone "abc Zz" | cat -e
bcd Aa$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['abc'], ['Les stagiaires du staff ne sentent pas toujours tres bon.'], ['AkjhZ zLKIJz , 23y '], [], [''], ['zzz ZZZ'], ['a', 'b']],
    ref: (args) => (args.length === 1 ? mapLetters(args[0], (i) => (i + 1) % 26) : '') + '\n',
  },
  {
    id: 'search_and_replace',
    level: 1,
    kind: 'program',
    file: 'search_and_replace.c',
    allowed: 'write, exit',
    subject: `
      <p>Escreve um programa que recebe 3 argumentos: uma string, uma letra a procurar e uma letra para a substituir. Mostra a string com todas as ocorrências da primeira letra trocadas pela segunda, seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 3, ou se o 2.º ou o 3.º argumento não tiverem exatamente um carácter, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./search_and_replace "banana" "a" "o" | cat -e
bonono$
$&gt; ./search_and_replace "banana" "an" "o" | cat -e
$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['Papache est un sabre', 'a', 'o'], ['zaz', 'art', 'zul'], ['zaz', 'r', 'u'],
      ['jacob', 'a', 'b', 'c', 'e'], ['ZoZ eT Dovid oiME le METol.', 'o', 'a'],
      ['wNcOre Un ExEmPle Pas Facilw a Ecrirw ', 'w', 'e'], ['banana', 'a', ''], ['banana', 'a'], []],
    ref: (args) => {
      if (args.length !== 3 || args[1].length !== 1 || args[2].length !== 1) return '\n';
      return args[0].split(args[1]).join(args[2]) + '\n';
    },
  },
  {
    id: 'ulstr',
    level: 1,
    kind: 'program',
    file: 'ulstr.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e a mostra com as minúsculas trocadas por maiúsculas e vice-versa, seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./ulstr "Hello World 42" | cat -e
hELLO wORLD 42$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [
      ["L'eSPrit nE peUt plUs pRogResSer s'Il staGne et sI peRsIsTent VAnIte et auto-justification."],
      ["S'enTOuRer dE sECreT eSt uN sIGnE De mAnQuE De coNNaiSSanCe.  "],
      ["3:21 Ba  tOut  moUn ki Ka di KE m'en Ka fe fot"], [], ['!?'], [''], ['a', 'b'],
    ],
    ref: (args) => (args.length === 1
      ? args[0].replace(/[a-zA-Z]/g, (c) => (c <= 'Z' ? c.toLowerCase() : c.toUpperCase()))
      : '') + '\n',
  },
];
