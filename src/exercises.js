// Exercise definitions. Subjects and explanations are written for this project.
// kind: 'program' (has its own main) or 'function' (graded with a test main).
// ref(args) gives the expected stdout for a test's arguments.

const isBlank = (c) => c === ' ' || c === '\t';

export const exercises = [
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
      ['hello world'], ['   espaços antes'], ['\t tab e espaço'], ['única'], [''], ['    '],
      [], ['a', 'b'], ['fim com espaços   '], ['  um\tdois'],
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
    steps: [
      { title: 'Perceber o problema',
        body: `<p>Entrada: <code>argv[1]</code>. Saída: a primeira palavra + <code>\\n</code>.</p>
<p>Casos especiais: sem argumentos, mais de um argumento, string vazia, string só com espaços.</p>` },
      { title: 'Validar os argumentos',
        body: `<p>Só trabalhamos se <code>argc == 2</code> (o nome do programa + 1 argumento). Em qualquer caso, o <code>\\n</code> final é sempre escrito.</p>
<pre>if (argc == 2)
{
    /* ... */
}
write(1, "\\n", 1);</pre>` },
      { title: 'Saltar os espaços iniciais',
        body: `<p>Usa um índice <code>i</code> e avança enquanto o carácter for espaço ou tab.</p>
<pre>while (argv[1][i] == ' ' || argv[1][i] == '\\t')
    i++;</pre>` },
      { title: 'Escrever a palavra',
        body: `<p>Agora escreve carácter a carácter até encontrar um espaço, um tab, ou o fim da string (<code>'\\0'</code>).</p>
<pre>while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')
{
    write(1, &amp;argv[1][i], 1);
    i++;
}</pre>
<p><b>Erro comum:</b> esquecer a condição <code>argv[1][i]</code> e ler para lá do fim da string.</p>` },
      { title: 'Testar',
        body: `<p>No terminal:</p>
<pre>gcc -Wall -Wextra -Werror first_word.c
./a.out "  hello world" | cat -e
grademe</pre>` },
    ],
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
    steps: [
      { title: 'Perceber o problema',
        body: `<p>Um ciclo de 1 a 100. Em cada número decides o que escrever. Só podes usar <code>write</code>, por isso não há <code>printf</code>.</p>` },
      { title: 'A ordem das condições',
        body: `<p>Testa primeiro o caso <b>3 e 5</b> (<code>i % 15 == 0</code>). Se testares o 3 primeiro, o 15 mostraria só <code>fizz</code>.</p>` },
      { title: 'Escrever um número com write',
        body: `<p>Precisas de uma função recursiva que escreve os dígitos do mais significativo para o menos significativo:</p>
<pre>void put_nbr(int n)
{
    char c;

    if (n &gt;= 10)
        put_nbr(n / 10);
    c = n % 10 + '0';
    write(1, &amp;c, 1);
}</pre>` },
      { title: 'Juntar tudo',
        body: `<pre>i = 1;
while (i &lt;= 100)
{
    if (i % 15 == 0)
        write(1, "fizzbuzz", 8);
    else if (i % 3 == 0)
        write(1, "fizz", 4);
    else if (i % 5 == 0)
        write(1, "buzz", 4);
    else
        put_nbr(i);
    write(1, "\\n", 1);
    i++;
}</pre>` },
    ],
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
    steps: [
      { title: 'Perceber o problema',
        body: `<p>Uma string em C termina com <code>'\\0'</code>. O tamanho é quantos caracteres há antes dele.</p>` },
      { title: 'Contar com um índice',
        body: `<pre>int i;

i = 0;
while (str[i] != '\\0')
    i++;
return (i);</pre>
<p>Quando o ciclo pára, <code>i</code> é exatamente o número de caracteres.</p>` },
      { title: 'Testar sem main',
        body: `<p>O diretório já tem um <code>main.c</code> de teste (vê-o com <code>cat main.c</code>). Compila os dois ficheiros juntos:</p>
<pre>gcc -Wall -Wextra -Werror ft_strlen.c main.c
./a.out "42 Lisboa"</pre>
<p>O <code>grademe</code> faz o mesmo automaticamente, com vários testes.</p>` },
    ],
  },
];

export const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
