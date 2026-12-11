// Level 2 exercises. See ./index.js for the format.
import { PROGRAM_STARTER, words } from './util.js';

export default [
  {
    id: 'inter',
    level: 2,
    kind: 'program',
    file: 'inter.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe duas strings e mostra, sem repetições, os caracteres que aparecem <b>nas duas</b>, pela ordem em que aparecem na primeira. Seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 2, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./inter "padinton" "paqefwtdjetyiytjneytjoeyjnejeyj" | cat -e
padinto$
$&gt; ./inter "abc" "xyz" | cat -e
$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['padinton', 'paqefwtdjetyiytjneytjoeyjnejeyj'], ['abc', 'xyz'], ['aaabbb', 'ba'],
      ['hello world', 'lo w'], ['', 'abc'], ['abc'], []],
    ref: (args) => {
      if (args.length !== 2) return '\n';
      let out = '';
      for (const c of args[0]) if (args[1].includes(c) && !out.includes(c)) out += c;
      return out + '\n';
    },
    steps: [
      { title: 'Perceber o problema',
        body: `<p>Para cada carácter de <code>s1</code>, escreve-o se (1) existir em <code>s2</code> e (2) ainda não tiver sido escrito.</p>` },
      { title: 'Uma tabela de "já vistos"',
        body: `<p>A forma mais simples é um array com uma posição por carácter possível:</p>
<pre>int seen[256] = {0};</pre>
<p>Primeiro marca os caracteres de <code>s2</code> com <code>1</code>.</p>
<pre>while (s2[i])
    seen[(unsigned char)s2[i++]] = 1;</pre>` },
      { title: 'Escrever cada um uma vez',
        body: `<p>Depois percorre <code>s1</code>. Se <code>seen[c] == 1</code>, escreve-o e muda para <code>2</code>, para não o escrever de novo.</p>
<pre>if (seen[c] == 1)
{
    write(1, &amp;s1[i], 1);
    seen[c] = 2;
}</pre>` },
    ],
  },
  {
    id: 'last_word',
    level: 2,
    kind: 'program',
    file: 'last_word.c',
    allowed: 'write',
    subject: `
      <p>Escreve um programa que recebe uma string e mostra a <b>última palavra</b>, seguida de <code>\\n</code>. As palavras são separadas por espaços ou tabs.</p>
      <p>Se o número de argumentos não for 1, ou não houver palavras, mostra apenas <code>\\n</code>.</p>
      <pre>$&gt; ./last_word "olá mundo  " | cat -e
mundo$</pre>`,
    starter: PROGRAM_STARTER,
    tests: [['hello world'], ['fim com espaços   '], ['única'], ['  \t  '], [''], ['um\tdois\t'], [], ['a', 'b']],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      const w = words(args[0]);
      return (w[w.length - 1] ?? '') + '\n';
    },
    steps: [
      { title: 'Começar pelo fim',
        body: `<p>Vai até ao fim da string e anda para trás, saltando os espaços e tabs finais.</p>` },
      { title: 'Encontrar o início da palavra',
        body: `<pre>i = len - 1;
while (i &gt;= 0 &amp;&amp; (s[i] == ' ' || s[i] == '\\t'))
    i--;
end = i;
while (i &gt;= 0 &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\\t')
    i--;
/* a palavra vai de i + 1 até end */</pre>` },
      { title: 'Escrever',
        body: `<pre>write(1, &amp;s[i + 1], end - i);</pre>
<p>Se a string só tiver espaços, <code>end</code> fica <code>-1</code> e <code>end - i</code> é <code>0</code>: não escreve nada.</p>` },
    ],
  },
  {
    id: 'ft_atoi',
    level: 2,
    kind: 'function',
    file: 'ft_atoi.c',
    allowed: '(nenhuma)',
    prototype: 'int\tft_atoi(const char *str);',
    subject: `
      <p>Reproduz o comportamento de <code>atoi</code>: converte o início de <code>str</code> num <code>int</code>.</p>
      <p>Salta os espaços iniciais (espaço, <code>\\t</code>, <code>\\n</code>, <code>\\v</code>, <code>\\f</code>, <code>\\r</code>), aceita <b>um</b> sinal <code>+</code> ou <code>-</code>, e lê dígitos até encontrar outro carácter.</p>
      <pre>int\tft_atoi(const char *str);</pre>`,
    starter: `int\tft_atoi(const char *str)
{
\t
}
`,
    testMain: `#include <stdio.h>
int ft_atoi(const char *str);
int main(int argc, char **argv)
{
    if (argc > 1)
        printf("%d\\n", ft_atoi(argv[1]));
    return (0);
}
`,
    tests: [['42'], ['   -42'], ['+7abc'], ['--5'], ['+-5'], [' \t\n 123 456'], ['abc'], [''], ['-0'],
      ['2147483647'], ['-2147483648']],
    ref: (args) => {
      const m = args[0].match(/^[ \t\n\v\f\r]*([+-]?)(\d*)/);
      const n = m[2] ? Number(m[2]) : 0;
      return `${m[1] === '-' ? -n || 0 : n}\n`;
    },
    steps: [
      { title: 'Três fases',
        body: `<ol><li>saltar espaços;</li><li>ler um sinal (no máximo um);</li><li>ler dígitos.</li></ol>` },
      { title: 'Espaços e sinal',
        body: `<pre>while (*str == ' ' || (*str &gt;= '\\t' &amp;&amp; *str &lt;= '\\r'))
    str++;
sign = 1;
if (*str == '-' || *str == '+')
{
    if (*str == '-')
        sign = -1;
    str++;
}</pre>
<p><code>'\\t'</code> a <code>'\\r'</code> são os códigos 9 a 13: <code>\\t \\n \\v \\f \\r</code>.</p>` },
      { title: 'Dígitos',
        body: `<pre>result = 0;
while (*str &gt;= '0' &amp;&amp; *str &lt;= '9')
{
    result = result * 10 + (*str - '0');
    str++;
}
return (result * sign);</pre>
<p>Cada novo dígito "empurra" os anteriores uma casa para a esquerda (× 10).</p>` },
    ],
  },
];
