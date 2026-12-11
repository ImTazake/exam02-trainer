// Level 2 exercises. See ./index.js for the format.
import { PROGRAM_STARTER, words, mapLetters } from './util.js';

export default [
  {
    id: 'alpha_mirror',
    level: 2,
    kind: 'program',
    file: 'alpha_mirror.c',
    allowed: 'write',
    subject: `
      <p>Mostra a string com cada letra trocada pela "oposta" no alfabeto (<code>a</code> ↔ <code>z</code>, <code>b</code> ↔ <code>y</code>, …), mantendo maiúsculas e minúsculas, seguida de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 1, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['abc'], ['My horse is Amazing.'], [], ['AZaz mM'], ['42 !?'], [''], ['a', 'b']],
    ref: (args) => (args.length === 1 ? mapLetters(args[0], (i) => 25 - i) : '') + '\n',
  },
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
    tests: [['padinton', 'paqefwtdjetyiytjneytjoeyjnejeyj'], ['dddf6vewg64f', 'gtwthgdwthdwgefewehgwrekhwjwi'],
      ['rien', 'cettephrasenecomparerien'], [], ['rien'], ['abc', 'xyz'], ['hello world', 'lo w'], ['', 'abc']],
    ref: (args) => {
      if (args.length !== 2) return '\n';
      let out = '';
      for (const c of args[0]) if (args[1].includes(c) && !out.includes(c)) out += c;
      return out + '\n';
    },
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
    tests: [['FOR PONY'], ['this        ...       is sparta, then again, maybe    not'], ['   '], ['a', 'b'],
      ['  lorem,ipsum  '], ['única'], ['  \t  '], [''], ['um\tdois\t'], []],
    ref: (args) => {
      if (args.length !== 1) return '\n';
      const w = words(args[0]);
      return (w[w.length - 1] ?? '') + '\n';
    },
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
  },
  {
    id: 'camel_to_snake',
    level: 2,
    kind: 'program',
    file: 'camel_to_snake.c',
    allowed: 'malloc, realloc, write',
    subject: `
      <p>Converte uma string em <i>lowerCamelCase</i> (<code>helloWorld</code>) para <i>snake_case</i> (<code>hello_world</code>), seguida de <code>\\n</code>.</p>
      <p>Cada maiúscula passa a <code>_</code> + a mesma letra em minúscula. Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['hereIsACamelCaseWord'], ['helloWorld'], [], ['simple'], ['aBC'], [''], ['a', 'b']],
    ref: (args) => (args.length === 1 ? args[0].replace(/[A-Z]/g, (c) => '_' + c.toLowerCase()) : '') + '\n',
  },
  {
    id: 'do_op',
    level: 2,
    kind: 'program',
    file: 'do_op.c',
    allowed: 'atoi, printf, write',
    subject: `
      <p>Recebe três argumentos: um número, um operador (<code>+ - * / %</code>) e outro número. Mostra o resultado da operação, seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 3, mostra só <code>\\n</code>.</p>
      <p>No exame podes entregar vários ficheiros (<code>*.c, *.h</code>); aqui basta o <code>do_op.c</code>.</p>`,
    starter: `#include <stdio.h>
#include <stdlib.h>

int\tmain(int argc, char **argv)
{
\t
\treturn (0);
}
`,
    tests: [['123', '*', '456'], ['9828', '/', '234'], ['1', '+', '-43'], [], ['10', '-', '52'], ['-7', '/', '2'],
      ['-7', '%', '3'], ['17', '%', '5'], ['0', '*', '-5'], ['1', '+']],
    ref: (args) => {
      if (args.length !== 3) return '\n';
      const a = Number(args[0]);
      const b = Number(args[2]);
      const r = { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b), '%': a % b }[args[1]];
      return `${r}\n`;
    },
  },
  {
    id: 'ft_strcmp',
    level: 2,
    kind: 'function',
    file: 'ft_strcmp.c',
    allowed: '(nenhuma)',
    prototype: 'int\tft_strcmp(char *s1, char *s2);',
    subject: `
      <p>Reproduz o <code>strcmp</code>: compara <code>s1</code> e <code>s2</code> carácter a carácter e devolve um valor <b>negativo</b> se <code>s1</code> vem antes, <b>0</b> se são iguais, e <b>positivo</b> se vem depois.</p>
      <p>O teste só verifica o sinal do resultado (como o <code>man strcmp</code> garante).</p>`,
    starter: `int\tft_strcmp(char *s1, char *s2)
{
\t
}
`,
    testMain: `#include <stdio.h>
int ft_strcmp(char *s1, char *s2);
int main(int argc, char **argv)
{
    int r;

    if (argc < 3)
        return (0);
    r = ft_strcmp(argv[1], argv[2]);
    printf("%d\\n", (r > 0) - (r < 0));
    return (0);
}
`,
    tests: [['abc', 'abc'], ['abc', 'abd'], ['abd', 'abc'], ['abc', 'ab'], ['ab', 'abc'], ['', ''], ['', 'a'],
      ['a', ''], ['Hello', 'hello'], ['42', '42 ']],
    ref: ([a, b]) => `${a === b ? 0 : a < b ? -1 : 1}\n`,
  },
  {
    id: 'ft_strcspn',
    level: 2,
    kind: 'function',
    file: 'ft_strcspn.c',
    allowed: '(nenhuma)',
    prototype: 'size_t\tft_strcspn(const char *s, const char *reject);',
    subject: `
      <p>Reproduz o <code>strcspn</code>: devolve quantos caracteres há no <b>início</b> de <code>s</code> antes de aparecer um carácter que esteja em <code>reject</code>.</p>
      <p>Exemplo: <code>ft_strcspn("hello", "lo")</code> devolve <code>2</code> (o <code>l</code> está na posição 2). Se nenhum aparecer, devolve o tamanho de <code>s</code>.</p>
      <p>Para usar <code>size_t</code>, inclui <code>&lt;stddef.h&gt;</code> (ou <code>&lt;string.h&gt;</code>).</p>`,
    starter: `#include <stddef.h>

size_t\tft_strcspn(const char *s, const char *reject)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stddef.h>
size_t ft_strcspn(const char *s, const char *reject);
int main(int argc, char **argv)
{
    if (argc < 3)
        return (0);
    printf("%zu\\n", ft_strcspn(argv[1], argv[2]));
    return (0);
}
`,
    tests: [['hello', 'lo'], ['hello', 'xyz'], ['hello', 'h'], ['', 'abc'], ['abc', ''], ['42 Lisboa', ' '], ['abcdef', 'fed']],
    ref: ([s, r]) => {
      let i = 0;
      while (i < s.length && !r.includes(s[i])) i++;
      return `${i}\n`;
    },
  },
  {
    id: 'ft_strdup',
    level: 2,
    kind: 'function',
    file: 'ft_strdup.c',
    allowed: 'malloc',
    prototype: 'char\t*ft_strdup(char *src);',
    subject: `
      <p>Reproduz o <code>strdup</code>: aloca memória nova com <code>malloc</code>, copia para lá a string <code>src</code> (com o <code>'\\0'</code>) e devolve o ponteiro para a cópia.</p>`,
    starter: `#include <stdlib.h>

char\t*ft_strdup(char *src)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
char *ft_strdup(char *src);
int main(int argc, char **argv)
{
    char *d;

    if (argc < 2)
        return (0);
    d = ft_strdup(argv[1]);
    printf("%s|%s\\n", d, d == argv[1] ? "não é uma cópia nova" : "ok");
    free(d);
    return (0);
}
`,
    tests: [['hello'], [''], ['42 Lisboa'], ['uma string bem mais comprida com espaços']],
    ref: (args) => `${args[0]}|ok\n`,
  },
  {
    id: 'ft_strpbrk',
    level: 2,
    kind: 'function',
    file: 'ft_strpbrk.c',
    allowed: '(nenhuma)',
    prototype: 'char\t*ft_strpbrk(const char *s1, const char *s2);',
    subject: `
      <p>Reproduz o <code>strpbrk</code>: devolve um ponteiro para o <b>primeiro</b> carácter de <code>s1</code> que também exista em <code>s2</code>, ou <code>NULL</code> se não houver nenhum.</p>
      <p>Exemplo: <code>ft_strpbrk("hello world", "ow")</code> aponta para <code>"o world"</code>.</p>`,
    starter: `#include <stddef.h>

char\t*ft_strpbrk(const char *s1, const char *s2)
{
\t
}
`,
    testMain: `#include <stdio.h>
char *ft_strpbrk(const char *s1, const char *s2);
int main(int argc, char **argv)
{
    char *r;

    if (argc < 3)
        return (0);
    r = ft_strpbrk(argv[1], argv[2]);
    if (!r)
        printf("NULL\\n");
    else
        printf("posição %d: \\"%s\\"\\n", (int)(r - argv[1]), r);
    return (0);
}
`,
    tests: [['hello world', 'ow'], ['hello', 'xyz'], ['hello', 'h'], ['', 'abc'], ['abc', ''], ['42 Lisboa', ' '], ['abcdef', 'fed']],
    ref: ([a, b]) => {
      const i = [...a].findIndex((c) => b.includes(c));
      return i < 0 ? 'NULL\n' : `posição ${i}: "${a.slice(i)}"\n`;
    },
  },
  {
    id: 'ft_strrev',
    level: 2,
    kind: 'function',
    file: 'ft_strrev.c',
    allowed: '(nenhuma)',
    prototype: 'char\t*ft_strrev(char *str);',
    subject: `
      <p>Inverte a string <b>no próprio sítio</b> (sem alocar outra) e devolve o mesmo ponteiro que recebeu.</p>`,
    starter: `char\t*ft_strrev(char *str)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <string.h>
char *ft_strrev(char *str);
int main(int argc, char **argv)
{
    char buf[1024];
    char *r;

    if (argc < 2)
        return (0);
    strcpy(buf, argv[1]);
    r = ft_strrev(buf);
    printf("%s|%s\\n", buf, r == buf ? "ok" : "retorno errado");
    return (0);
}
`,
    tests: [['hello'], ['ab'], ['a'], [''], ['abc'], ['42 Lisboa']],
    ref: (args) => `${[...args[0]].reverse().join('')}|ok\n`,
  },
  {
    id: 'ft_strspn',
    level: 2,
    kind: 'function',
    file: 'ft_strspn.c',
    allowed: '(nenhuma)',
    prototype: 'size_t\tft_strspn(const char *s, const char *accept);',
    subject: `
      <p>Reproduz o <code>strspn</code>: devolve quantos caracteres seguidos, a partir do <b>início</b> de <code>s</code>, pertencem todos a <code>accept</code>.</p>
      <p>Exemplo: <code>ft_strspn("aabbcd", "ab")</code> devolve <code>4</code>. É o contrário do <code>strcspn</code>.</p>`,
    starter: `#include <stddef.h>

size_t\tft_strspn(const char *s, const char *accept)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stddef.h>
size_t ft_strspn(const char *s, const char *accept);
int main(int argc, char **argv)
{
    if (argc < 3)
        return (0);
    printf("%zu\\n", ft_strspn(argv[1], argv[2]));
    return (0);
}
`,
    tests: [['aabbcd', 'ab'], ['hello', 'xyz'], ['hello', 'leh'], ['', 'abc'], ['abc', ''], ['   42', ' '], ['123abc', '0123456789']],
    ref: ([s, a]) => {
      let i = 0;
      while (i < s.length && a.includes(s[i])) i++;
      return `${i}\n`;
    },
  },
  {
    id: 'is_power_of_2',
    level: 2,
    kind: 'function',
    file: 'is_power_of_2.c',
    allowed: '(nenhuma)',
    prototype: 'int\tis_power_of_2(unsigned int n);',
    subject: `
      <p>Devolve <code>1</code> se <code>n</code> for uma potência de 2 (1, 2, 4, 8, …) e <code>0</code> caso contrário. O <code>0</code> não é potência de 2.</p>`,
    starter: `int\tis_power_of_2(unsigned int n)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
int is_power_of_2(unsigned int n);
int main(int argc, char **argv)
{
    if (argc < 2)
        return (0);
    printf("%d\\n", is_power_of_2((unsigned int)strtoul(argv[1], NULL, 10)));
    return (0);
}
`,
    tests: [['0'], ['1'], ['2'], ['3'], ['4'], ['6'], ['64'], ['1023'], ['1024'], ['2147483648'], ['4294967295']],
    ref: ([s]) => {
      const n = BigInt(s);
      return `${n > 0n && (n & (n - 1n)) === 0n ? 1 : 0}\n`;
    },
  },
  {
    id: 'max',
    level: 2,
    kind: 'function',
    file: 'max.c',
    allowed: '(nenhuma)',
    prototype: 'int\tmax(int *tab, unsigned int len);',
    subject: `
      <p>Recebe um array de <code>int</code> e o número de elementos, e devolve o <b>maior</b>. Se o array estiver vazio (<code>len == 0</code>), devolve <code>0</code>.</p>`,
    starter: `int\tmax(int *tab, unsigned int len)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
int max(int *tab, unsigned int len);
int main(int argc, char **argv)
{
    int tab[64];
    int i;

    i = 1;
    while (i < argc && i <= 64)
    {
        tab[i - 1] = atoi(argv[i]);
        i++;
    }
    printf("%d\\n", max(tab, argc - 1));
    return (0);
}
`,
    tests: [['1', '5', '3'], ['42'], [], ['-5', '-2', '-9'], ['7', '7', '7'], ['3', '2', '1'], ['-2147483648', '2147483647'], ['0', '-1']],
    ref: (args) => `${args.length ? Math.max(...args.map(Number)) : 0}\n`,
  },
  {
    id: 'print_bits',
    level: 2,
    kind: 'function',
    file: 'print_bits.c',
    allowed: 'write',
    prototype: 'void\tprint_bits(unsigned char octet);',
    subject: `
      <p>Recebe um byte e mostra-o em binário, com os 8 bits, <b>sem</b> <code>\\n</code> no fim. Exemplo: <code>2</code> → <code>00000010</code>.</p>
      <p>O <code>main</code> de teste escreve o <code>\\n</code> depois de chamar a tua função.</p>`,
    starter: `#include <unistd.h>

void\tprint_bits(unsigned char octet)
{
\t
}
`,
    testMain: `#include <unistd.h>
#include <stdlib.h>
void print_bits(unsigned char octet);
int main(int argc, char **argv)
{
    if (argc < 2)
        return (0);
    print_bits((unsigned char)atoi(argv[1]));
    write(1, "\\n", 1);
    return (0);
}
`,
    tests: [['2'], ['0'], ['1'], ['255'], ['128'], ['42'], ['170']],
    ref: ([n]) => `${Number(n).toString(2).padStart(8, '0')}\n`,
  },
  {
    id: 'reverse_bits',
    level: 2,
    kind: 'function',
    file: 'reverse_bits.c',
    allowed: '(nenhuma)',
    prototype: 'unsigned char\treverse_bits(unsigned char octet);',
    subject: `
      <p>Recebe um byte e devolve-o com os bits pela <b>ordem inversa</b>: o bit da direita passa para a esquerda, e assim por diante.</p>
      <p>Exemplo: <code>00100110</code> (38) → <code>01100100</code> (100). O teste mostra o resultado em binário.</p>`,
    starter: `unsigned char\treverse_bits(unsigned char octet)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
unsigned char reverse_bits(unsigned char octet);
int main(int argc, char **argv)
{
    unsigned char r;
    int i;

    if (argc < 2)
        return (0);
    r = reverse_bits((unsigned char)atoi(argv[1]));
    i = 7;
    while (i >= 0)
        printf("%d", (r >> i--) & 1);
    printf(" (%d)\\n", r);
    return (0);
}
`,
    tests: [['38'], ['0'], ['1'], ['255'], ['128'], ['2'], ['240']],
    ref: ([n]) => {
      const r = parseInt(Number(n).toString(2).padStart(8, '0').split('').reverse().join(''), 2);
      return `${r.toString(2).padStart(8, '0')} (${r})\n`;
    },
  },
  {
    id: 'snake_to_camel',
    level: 2,
    kind: 'program',
    file: 'snake_to_camel.c',
    allowed: 'malloc, free, realloc, write',
    subject: `
      <p>O contrário do <code>camel_to_snake</code>: converte <i>snake_case</i> (<code>hello_world</code>) para <i>lowerCamelCase</i> (<code>helloWorld</code>), seguido de <code>\\n</code>.</p>
      <p>Cada <code>_</code> desaparece e a letra a seguir passa a maiúscula. Sem argumentos, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['here_is_a_snake_case_word'], ['hello_world'], [], ['simple'], ['a_b_c'], [''], ['a', 'b']],
    ref: (args) => (args.length === 1 ? args[0].replace(/_([a-z])/g, (_, c) => c.toUpperCase()) : '') + '\n',
  },
  {
    id: 'swap_bits',
    level: 2,
    kind: 'function',
    file: 'swap_bits.c',
    allowed: '(nenhuma)',
    prototype: 'unsigned char\tswap_bits(unsigned char octet);',
    subject: `
      <p>Recebe um byte e troca as suas duas metades de 4 bits. Exemplo: <code>0100 0001</code> (65) → <code>0001 0100</code> (20). O teste mostra o resultado em binário.</p>`,
    starter: `unsigned char\tswap_bits(unsigned char octet)
{
\t
}
`,
    testMain: `#include <stdio.h>
#include <stdlib.h>
unsigned char swap_bits(unsigned char octet);
int main(int argc, char **argv)
{
    unsigned char r;
    int i;

    if (argc < 2)
        return (0);
    r = swap_bits((unsigned char)atoi(argv[1]));
    i = 7;
    while (i >= 0)
        printf("%d", (r >> i--) & 1);
    printf(" (%d)\\n", r);
    return (0);
}
`,
    tests: [['65'], ['0'], ['1'], ['255'], ['240'], ['15'], ['42']],
    ref: ([n]) => {
      const v = Number(n);
      const r = ((v >> 4) | (v << 4)) & 255;
      return `${r.toString(2).padStart(8, '0')} (${r})\n`;
    },
  },
  {
    id: 'union',
    level: 2,
    kind: 'program',
    file: 'union.c',
    allowed: 'write',
    subject: `
      <p>Recebe duas strings e mostra, <b>sem repetições</b>, todos os caracteres que aparecem numa <b>ou</b> na outra, pela ordem em que aparecem (primeiro a 1.ª string, depois a 2.ª). Seguido de <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 2, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['zpadinton', 'paqefwtdjetyiytjneytjoeyjnejeyj'], ['ddf6vewg64f', 'gtwthgdwthdwfteewhrtag6h4ffdhsd'],
      ['rien', 'cette phrase ne cache rien'], [], ['rien'], ['', ''], ['aaa', ''], ['', 'bab']],
    ref: (args) => {
      if (args.length !== 2) return '\n';
      let out = '';
      for (const c of args[0] + args[1]) if (!out.includes(c)) out += c;
      return out + '\n';
    },
  },
  {
    id: 'wdmatch',
    level: 2,
    kind: 'program',
    file: 'wdmatch.c',
    allowed: 'write',
    subject: `
      <p>Recebe duas strings. Se for possível escrever a 1.ª usando caracteres da 2.ª <b>pela mesma ordem</b> (podes saltar caracteres da 2.ª), mostra a 1.ª seguida de <code>\\n</code>; senão, mostra só <code>\\n</code>.</p>
      <p>Se o número de argumentos não for 2, mostra só <code>\\n</code>.</p>`,
    starter: PROGRAM_STARTER,
    tests: [['faya', 'fgvvfdxcacpolhyghbreda'], ['faya', 'fgvvfdxcacpolhyghbred'],
      ['quarante deux', 'qfqfsudf arzgsayns tsregfdgs sjytdekuoixq '], ['error', 'rrerrrfiiljdfxjyuifrrvcoojh'], [],
      ['', 'abc'], ['abc', 'abc'], ['abc', 'cba'], ['a']],
    ref: (args) => {
      if (args.length !== 2) return '\n';
      const [a, b] = args;
      let i = 0;
      for (const c of b) if (i < a.length && c === a[i]) i++;
      return (i === a.length ? a : '') + '\n';
    },
  },
];
