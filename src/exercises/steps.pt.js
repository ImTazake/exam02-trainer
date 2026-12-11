// Os passos do modo "aprender passo a passo", em português: id -> [[título, corpo], ...].
// A versão inglesa (steps.en.js) tem os mesmos ids e o mesmo número de passos (verificado por tools/check-tests.mjs).
const h = String.raw;

export default {
  first_word: [
    ['A ideia', h`<p>Recebes uma frase em <code>argv[1]</code> e tens de escrever só a <b>primeira palavra</b>, seguida de <code>\n</code>.</p>
<p>Pensa num cursor <code>i</code> que percorre a string em duas fases:</p>
<ol><li>salta os espaços e tabs do início;</li><li>escreve caracteres até chegar a um espaço, um tab ou ao fim (<code>'\0'</code>).</li></ol>
<table class="walk"><tr><th>argv[1]</th><th>fase 1 pára em</th><th>escreve</th></tr>
<tr><td>"&nbsp;&nbsp;hello world"</td><td>i = 2 ('h')</td><td>hello</td></tr>
<tr><td>"FOR PONY"</td><td>i = 0 ('F')</td><td>FOR</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>Número de argumentos errado</b> (<code>./first_word</code> ou <code>./first_word "a" "b"</code>): escreve só <code>\n</code>.</li>
<li><b>String só com espaços</b> (<code>"   "</code>) ou vazia (<code>""</code>): não há palavra, escreve só <code>\n</code>.</li>
<li><b>Tabs</b> contam como espaços: <code>"\t um"</code> dá <code>um</code>.</li>
<li>A palavra pode ter pontuação: <code>"lorem,ipsum"</code> é uma só palavra.</li></ul>
<div class="box tip">O truque para não te esqueceres do <code>\n</code>: escreve-o <b>fora</b> do <code>if</code>, no fim do <code>main</code>. Assim sai sempre, com ou sem palavra.</div>`],
    ['Passo a passo', h`<p>1. Só trabalhas se houver exatamente um argumento (<code>argc == 2</code>: o nome do programa + 1).</p>
<p>2. Salta os brancos do início:</p>
<pre>while (argv[1][i] == ' ' || argv[1][i] == '\t')
    i++;</pre>
<p>3. Escreve enquanto não for branco nem o fim:</p>
<pre>while (argv[1][i] &amp;&amp; argv[1][i] != ' ' &amp;&amp; argv[1][i] != '\t')
{
    write(1, &amp;argv[1][i], 1);
    i++;
}</pre>
<div class="box trap"><b>Armadilha:</b> sem a condição <code>argv[1][i]</code> (ou seja, <code>!= '\0'</code>) o ciclo continua para lá do fim da string e lê lixo da memória.</div>`],
    ['Juntar e testar', h`<pre>int main(int argc, char **argv)
{
    int i;

    i = 0;
    if (argc == 2)
    {
        /* saltar brancos */
        /* escrever a palavra */
    }
    write(1, "\n", 1);
    return (0);
}</pre>
<p>No terminal:</p>
<pre>gcc -Wall -Wextra -Werror first_word.c
./a.out "  hello world" | cat -e     →  hello$
./a.out "   " | cat -e               →  $
./a.out | cat -e                    →  $</pre>
<p>Quando estiver bem, corre <code>grademe</code>.</p>`],
  ],
  fizzbuzz: [
    ['A ideia', h`<p>Um ciclo de 1 a 100. Para cada número <code>i</code> escreves <b>uma</b> de quatro coisas, seguida de <code>\n</code>:</p>
<table class="walk"><tr><th>condição</th><th>escreve</th></tr>
<tr><td>múltiplo de 3 e de 5</td><td>fizzbuzz</td></tr><tr><td>só de 3</td><td>fizz</td></tr>
<tr><td>só de 5</td><td>buzz</td></tr><tr><td>nenhum</td><td>o número</td></tr></table>
<p>"Múltiplo de 3" em C é <code>i % 3 == 0</code> (o resto da divisão por 3 é zero).</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>A ordem dos testes:</b> testa primeiro o caso "3 e 5" (<code>i % 15 == 0</code>). Se testares o 3 primeiro, o 15 escreve só <code>fizz</code> e nunca chega ao <code>fizzbuzz</code>.</li>
<li><b>Só podes usar <code>write</code>:</b> não há <code>printf</code>, por isso precisas de uma função tua para escrever números.</li>
<li>O programa ignora os argumentos: corre sempre de 1 a 100, inclusive.</li></ul>`],
    ['Escrever um número com write', h`<p><code>write</code> só escreve caracteres. Para escrever 42 tens de escrever <code>'4'</code> e depois <code>'2'</code>. A forma mais curta é a recursão:</p>
<pre>void put_nbr(int n)
{
    char c;

    if (n &gt;= 10)
        put_nbr(n / 10);   /* primeiro os dígitos da esquerda */
    c = n % 10 + '0';      /* o último dígito, como carácter */
    write(1, &amp;c, 1);
}</pre>
<p>Para 42: <code>put_nbr(42)</code> chama <code>put_nbr(4)</code>, que escreve <code>'4'</code>; depois volta e escreve <code>42 % 10 = 2</code>.</p>
<div class="box tip"><code>n % 10 + '0'</code> transforma o dígito 2 no carácter <code>'2'</code>, porque os dígitos estão seguidos na tabela ASCII.</div>`],
    ['Juntar e testar', h`<pre>i = 1;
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
    write(1, "\n", 1);
    i++;
}</pre>
<pre>gcc -Wall -Wextra -Werror fizzbuzz.c
./a.out | cat -e     (vê o 15, o 30 e o 100)</pre>`],
  ],
  ft_strlen: [
    ['A ideia', h`<p>Uma string em C é uma fila de caracteres que acaba com <code>'\0'</code> (o byte zero). O comprimento é quantos caracteres há <b>antes</b> desse <code>'\0'</code>.</p>
<table class="walk"><tr><th>índice</th><td>0</td><td>1</td><td>2</td><td>3</td></tr>
<tr><th>"abc"</th><td>'a'</td><td>'b'</td><td>'c'</td><td>'\0'</td></tr></table>
<p>Contas até encontrar o <code>'\0'</code>: quando paras, o índice é o comprimento (3).</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>String vazia</b> (<code>""</code>): o primeiro carácter já é <code>'\0'</code>, o resultado é 0.</li>
<li>Espaços e pontuação contam como caracteres normais: <code>"42 Lisboa"</code> tem 9.</li>
<li>É uma <b>função</b>: entregas só <code>ft_strlen</code>, sem <code>main</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>int ft_strlen(char *str)
{
    int i;

    i = 0;
    while (str[i])     /* o mesmo que str[i] != '\0' */
        i++;
    return (i);
}</pre>
<p>O <code>main.c</code> do terminal chama a tua função com o argumento e escreve o resultado:</p>
<pre>gcc -Wall -Wextra -Werror ft_strlen.c main.c
./a.out "hello"     →  5
./a.out ""          →  0</pre>`],
  ],
  ft_putstr: [
    ['A ideia', h`<p>Escrever uma string no ecrã com <code>write</code>, que só sabe escrever bytes. Há duas maneiras:</p>
<ul><li>um <code>write</code> por carácter, até ao <code>'\0'</code>;</li><li>ou contar o comprimento e fazer um só <code>write(1, str, len)</code>.</li></ul>
<p>As duas estão certas. A primeira é a mais simples de escrever sem erros.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Não escrevas <code>\n</code></b>: o enunciado não o pede. O <code>\n</code> que vês nos testes vem do <code>main.c</code>.</li>
<li><b>String vazia:</b> não escreve nada (o ciclo nem começa).</li>
<li>O <code>1</code> em <code>write(1, ...)</code> é a saída padrão (stdout).</li></ul>`],
    ['Juntar e testar', h`<pre>#include &lt;unistd.h&gt;

void ft_putstr(char *str)
{
    int i;

    i = 0;
    while (str[i])
    {
        write(1, &amp;str[i], 1);
        i++;
    }
}</pre>
<div class="box tip"><code>&amp;str[i]</code> é o endereço do carácter <code>i</code>: <code>write</code> precisa de um endereço, não do carácter.</div>
<pre>gcc -Wall -Wextra -Werror ft_putstr.c main.c
./a.out "42 Lisboa" | cat -e     →  42 Lisboa$</pre>`],
  ],
  ft_strcpy: [
    ['A ideia', h`<p>Copiar <code>s2</code> para dentro de <code>s1</code>, carácter a carácter, <b>incluindo o <code>'\0'</code></b> final, e devolver <code>s1</code>.</p>
<table class="walk"><tr><th>passo</th><th>s1 depois</th></tr>
<tr><td>i = 0</td><td>h</td></tr><tr><td>i = 1</td><td>hi</td></tr><tr><td>fim: '\0'</td><td>hi\0</td></tr></table>
<p>O espaço em <code>s1</code> já existe (quem chama garante que chega): não usas <code>malloc</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Esquecer o <code>'\0'</code>:</b> o ciclo <code>while (s2[i])</code> pára antes dele. Tens de o copiar depois do ciclo. O teste enche <code>s1</code> de <code>'X'</code>, por isso um <code>'\0'</code> esquecido aparece logo como <code>helloXXXX...</code>.</li>
<li><b>Devolver <code>s1</code></b> (o início do destino), não <code>s2</code> nem um ponteiro já avançado.</li>
<li>String vazia: copia só o <code>'\0'</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>char *ft_strcpy(char *s1, char *s2)
{
    int i;

    i = 0;
    while (s2[i])
    {
        s1[i] = s2[i];
        i++;
    }
    s1[i] = '\0';
    return (s1);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strcpy.c main.c
./a.out "hello"     →  hello|ok</pre>
<p>O <code>|ok</code> confirma que devolveste o ponteiro certo.</p>`],
  ],
  ft_swap: [
    ['A ideia', h`<p>Trocar os valores de duas variáveis de quem chama. Por isso recebes <b>endereços</b> (<code>int *a</code>): se recebesses só os valores, trocavas cópias e quem chamou não via nada.</p>
<p><code>*a</code> quer dizer "o int que está no endereço <code>a</code>". Ler e escrever <code>*a</code> mexe na variável original.</p>`],
    ['A variável temporária', h`<p>Não dá para fazer <code>*a = *b; *b = *a;</code>: depois da primeira linha o valor antigo de <code>*a</code> perdeu-se. Guarda-o antes:</p>
<table class="walk"><tr><th>linha</th><th>*a</th><th>*b</th><th>tmp</th></tr>
<tr><td>início</td><td>1</td><td>2</td><td>—</td></tr>
<tr><td>tmp = *a</td><td>1</td><td>2</td><td>1</td></tr>
<tr><td>*a = *b</td><td>2</td><td>2</td><td>1</td></tr>
<tr><td>*b = tmp</td><td>2</td><td>1</td><td>1</td></tr></table>`],
    ['Juntar e testar', h`<pre>void ft_swap(int *a, int *b)
{
    int tmp;

    tmp = *a;
    *a = *b;
    *b = tmp;
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_swap.c main.c
./a.out 42 -42     →  -42 42</pre>
<div class="box trap"><b>Armadilha:</b> <code>int *tmp; *tmp = *a;</code> escreve num endereço que não existe. A variável temporária é um <code>int</code>, não um ponteiro.</div>`],
  ],
  repeat_alpha: [
    ['A ideia', h`<p>Cada letra é escrita tantas vezes quanto a sua posição no alfabeto: <code>a</code> 1 vez, <code>b</code> 2, …, <code>z</code> 26. O que não é letra é escrito uma vez.</p>
<p>A posição calcula-se com aritmética de caracteres:</p>
<pre>'c' - 'a' + 1  =  3
'C' - 'A' + 1  =  3</pre>
<p>Exemplo: <code>"abc"</code> → <code>a</code> + <code>bb</code> + <code>ccc</code> = <code>abbccc</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Maiúsculas:</b> mantêm-se maiúsculas e repetem-se pela mesma regra (<code>'A'</code> = 1).</li>
<li><b>Outros caracteres</b> (dígitos, espaços, pontuação) aparecem uma só vez.</li>
<li>Argumentos errados → só <code>\n</code>. String vazia → só <code>\n</code>.</li></ul>`],
    ['Passo a passo', h`<p>Para cada carácter <code>c</code> da string, calcula quantas vezes o escrever:</p>
<pre>n = 1;
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    n = c - 'a' + 1;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    n = c - 'A' + 1;
while (n-- &gt; 0)
    write(1, &amp;c, 1);</pre>
<div class="box tip">Usa uma variável <code>char c = argv[1][i];</code> em vez de repetir <code>argv[1][i]</code> em todo o lado: fica mais curto e mais fácil de ler.</div>`],
    ['Juntar e testar', h`<pre>if (argc == 2)
{
    i = 0;
    while (argv[1][i])
    {
        /* calcular n e escrever c n vezes */
        i++;
    }
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror repeat_alpha.c
./a.out "abc"              →  abbccc
./a.out "Alex." | cat -e   →  Alllllllllllleeeeexxxxxxxxxxxxxxxxxxxxxxxx.$</pre>`],
  ],
  rev_print: [
    ['A ideia', h`<p>Escrever a string ao contrário, seguida de <code>\n</code>. Duas fases:</p>
<ol><li>andar até ao fim para saber o comprimento;</li><li>voltar para trás e escrever do último carácter até ao primeiro.</li></ol>
<p>Para <code>"abc"</code> o comprimento é 3, por isso escreves os índices 2, 1, 0: <code>cba</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>O último carácter está em <code>len - 1</code></b>, não em <code>len</code> (aí está o <code>'\0'</code>).</li>
<li><b>Pára em 0, inclusive:</b> a condição é <code>i &gt;= 0</code>, com <code>i</code> do tipo <code>int</code> (com <code>unsigned</code> nunca fica negativo e o ciclo não acaba).</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>if (argc == 2)
{
    i = 0;
    while (argv[1][i])
        i++;
    i--;                       /* último carácter */
    while (i &gt;= 0)
    {
        write(1, &amp;argv[1][i], 1);
        i--;
    }
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror rev_print.c
./a.out "dub0 a POIL" | cat -e     →  LIOP a 0bud$
./a.out "" | cat -e                →  $</pre>`],
  ],
  rot_13: [
    ['A ideia', h`<p>Cada letra avança 13 posições no alfabeto, dando a volta no fim: <code>a→n</code>, <code>m→z</code>, <code>n→a</code>, <code>z→m</code>. O resto fica igual.</p>
<p>Como o alfabeto tem 26 letras, avançar 13 é o mesmo que recuar 13. Isso dá a regra mais simples:</p>
<table class="walk"><tr><th>letra</th><th>faz</th></tr>
<tr><td>a … m / A … M</td><td>+ 13</td></tr><tr><td>n … z / N … Z</td><td>− 13</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>Maiúsculas continuam maiúsculas</b> (<code>'Z'</code> → <code>'M'</code>).</li>
<li>Dígitos, espaços e pontuação não mudam.</li>
<li>Não faças <code>c + 13</code> sem ver o limite: <code>'z' + 13</code> não é uma letra.</li>
<li>Argumentos errados ou string vazia → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>c = argv[1][i];
if ((c &gt;= 'a' &amp;&amp; c &lt;= 'm') || (c &gt;= 'A' &amp;&amp; c &lt;= 'M'))
    c = c + 13;
else if ((c &gt;= 'n' &amp;&amp; c &lt;= 'z') || (c &gt;= 'N' &amp;&amp; c &lt;= 'Z'))
    c = c - 13;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror rot_13.c
./a.out "My horse is Amazing." | cat -e   →  Zl ubefr vf Nznmvat.$</pre>
<div class="box tip">Aplicar rot_13 duas vezes devolve o texto original: é uma boa forma de confirmares.</div>`],
  ],
  rotone: [
    ['A ideia', h`<p>Igual ao rot_13 mas a avançar só 1: cada letra passa à seguinte, e <code>z</code> volta a <code>a</code>.</p>
<table class="walk"><tr><th>letra</th><th>faz</th></tr>
<tr><td>a … y / A … Y</td><td>+ 1</td></tr><tr><td>z / Z</td><td>vira a / A</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>O <code>z</code> e o <code>Z</code></b> são o único caso especial: <code>'z' + 1</code> é <code>'{'</code>, não uma letra.</li>
<li>Mantém maiúsculas/minúsculas.</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>c = argv[1][i];
if (c == 'z')
    c = 'a';
else if (c == 'Z')
    c = 'A';
else if ((c &gt;= 'a' &amp;&amp; c &lt; 'z') || (c &gt;= 'A' &amp;&amp; c &lt; 'Z'))
    c++;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror rotone.c
./a.out "AkjhZ zLKIJz , 23y " | cat -e   →  BlkiA aMLJKa , 23z $</pre>`],
  ],
  search_and_replace: [
    ['A ideia', h`<p>Três argumentos: uma string, uma letra a procurar e uma letra para pôr no lugar. Percorres a string e escreves cada carácter, trocando os que forem iguais à letra procurada.</p>
<p><code>./a.out "Papache est un sabre" "a" "o"</code> → <code>Popoche est un sobre</code></p>`],
    ['Os casos que apanham', h`<ul>
<li><b><code>argc</code> tem de ser 4</b> (o programa + 3 argumentos). Senão, só <code>\n</code>.</li>
<li><b>O 2.º e o 3.º argumentos têm de ter exatamente 1 carácter.</b> <code>"zaz" "art" "zul"</code> → só <code>\n</code>. Verifica que <code>argv[2][1] == '\0'</code> e <code>argv[3][1] == '\0'</code>.</li>
<li>Se a letra não existir na string, escreves a string igual.</li></ul>
<div class="box trap"><b>Armadilha:</b> se <code>argv[2]</code> for <code>""</code>, <code>argv[2][1]</code> já está fora da string. Testa primeiro <code>argv[2][0]</code>.</div>`],
    ['Juntar e testar', h`<pre>if (argc == 4 &amp;&amp; argv[2][0] &amp;&amp; !argv[2][1]
    &amp;&amp; argv[3][0] &amp;&amp; !argv[3][1])
{
    i = 0;
    while (argv[1][i])
    {
        if (argv[1][i] == argv[2][0])
            write(1, &amp;argv[3][0], 1);
        else
            write(1, &amp;argv[1][i], 1);
        i++;
    }
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror search_and_replace.c
./a.out "zaz" "r" "u" | cat -e     →  zaz$</pre>`],
  ],
  ulstr: [
    ['A ideia', h`<p>Trocar maiúsculas por minúsculas e vice-versa. Na tabela ASCII, cada maiúscula está exatamente 32 posições antes da sua minúscula:</p>
<pre>'a' - 'A'  =  97 - 65  =  32</pre>
<p>Por isso: minúscula → <code>c - 32</code>; maiúscula → <code>c + 32</code>. O resto fica igual.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Só mexes em letras: <code>'3'</code>, <code>':'</code>, <code>'-'</code> e espaços passam iguais.</li>
<li>Os espaços no fim da string também se escrevem (vê o exemplo com <code>"...  "</code>).</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>c = argv[1][i];
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = c - 32;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = c + 32;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror ulstr.c
./a.out "3:21 Ba  tOut" | cat -e     →  3:21 bA  ToUT$</pre>
<div class="box tip">Podes escrever <code>c - 'a' + 'A'</code> em vez de <code>c - 32</code>: faz o mesmo e não precisas de decorar o 32.</div>`],
  ],
  alpha_mirror: [
    ['A ideia', h`<p>Cada letra é trocada pela "do lado oposto" do alfabeto: <code>a↔z</code>, <code>b↔y</code>, <code>c↔x</code>… Se <code>a</code> é a posição 0 e <code>z</code> a 25, a letra na posição <code>p</code> passa para a posição <code>25 - p</code>.</p>
<p>Em C isto resume-se a uma soma:</p>
<pre>novo = 'a' + 'z' - c      /* minúsculas */
novo = 'A' + 'Z' - c      /* maiúsculas */</pre>
<p>Confirma: <code>'a' + 'z' - 'd'</code> = <code>'w'</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Maiúsculas continuam maiúsculas (<code>'M'</code> → <code>'N'</code>).</li>
<li>O que não é letra fica igual.</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>c = argv[1][i];
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = 'a' + 'z' - c;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = 'A' + 'Z' - c;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror alpha_mirror.c
./a.out "My horse is Amazing." | cat -e   →  Nb slihv rh Znzarmt.$</pre>`],
  ],
  inter: [
    ['A ideia', h`<p>Escrever os caracteres que aparecem <b>nas duas</b> strings, pela ordem da primeira e <b>sem repetir</b>.</p>
<p>Para cada carácter <code>s1[i]</code>, fazes duas perguntas:</p>
<ol><li>Já apareceu antes em <code>s1</code> (posições 0 a i-1)? Se sim, já foi tratado: salta.</li><li>Existe em <code>s2</code>? Se sim, escreve-o.</li></ol>
<p><code>"padinton"</code> e <code>"paqefw..."</code>: o segundo <code>n</code> de padinto<b>n</b> já apareceu, por isso sai <code>padinto</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Repetidos na primeira string</b>: escreves só a primeira ocorrência.</li>
<li><b>Repetidos na segunda</b> não importam: basta existir uma vez.</li>
<li><code>argc</code> diferente de 3 → só <code>\n</code>.</li></ul>
<div class="box tip">Outra forma (mais rápida): uma tabela <code>int seen[256]</code> a zeros. Marcas os caracteres de <code>s2</code> com 1, e quando escreves um carácter de <code>s1</code> marcas com 2 para não o repetir.</div>`],
    ['Passo a passo', h`<p>Uma função auxiliar que diz se o carácter <code>c</code> está nas primeiras <code>n</code> posições de <code>s</code> (com <code>n = -1</code> para "a string toda"):</p>
<pre>int has(char *s, char c, int n)
{
    int i;

    i = 0;
    while (s[i] &amp;&amp; (n &lt; 0 || i &lt; n))
    {
        if (s[i] == c)
            return (1);
        i++;
    }
    return (0);
}</pre>
<pre>while (argv[1][i])
{
    if (!has(argv[1], argv[1][i], i) &amp;&amp; has(argv[2], argv[1][i], -1))
        write(1, &amp;argv[1][i], 1);
    i++;
}</pre>`],
    ['Juntar e testar', h`<pre>gcc -Wall -Wextra -Werror inter.c
./a.out "padinton" "paqefwtdjetyiytjneytjoeyjnejeyj" | cat -e   →  padinto$
./a.out "rien" "cettephrasenecomparerien" | cat -e            →  rien$
./a.out "rien" | cat -e                                       →  $</pre>`],
  ],
  last_word: [
    ['A ideia', h`<p>Escrever a <b>última</b> palavra. A forma mais fácil é começar pelo fim:</p>
<ol><li>vai até ao fim da string;</li><li>recua sobre os espaços/tabs do fim;</li><li>recua sobre a palavra até ao branco anterior (ou ao início): aí começa a palavra;</li><li>escreve dali até ao próximo branco.</li></ol>`],
    ['Os casos que apanham', h`<ul>
<li><b>Espaços no fim</b>: <code>"  lorem,ipsum  "</code> → <code>lorem,ipsum</code>.</li>
<li><b>Só espaços ou string vazia</b>: não há palavra → só <code>\n</code>.</li>
<li><b>Uma só palavra</b>: a palavra começa no índice 0; não recues para índices negativos.</li>
<li>Tabs contam como espaços.</li></ul>`],
    ['Passo a passo', h`<pre>i = 0;
while (s[i])
    i++;
i--;
while (i &gt;= 0 &amp;&amp; (s[i] == ' ' || s[i] == '\t'))
    i--;                               /* brancos do fim */
while (i &gt;= 0 &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
    i--;                               /* a palavra */
i++;                                   /* início da palavra */
while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
    write(1, &amp;s[i++], 1);</pre>
<div class="box trap"><b>Armadilha:</b> a ordem das condições importa. <code>i &gt;= 0 &amp;&amp; s[i] ...</code> verifica o limite antes de ler; ao contrário lerias <code>s[-1]</code>.</div>`],
    ['Juntar e testar', h`<pre>gcc -Wall -Wextra -Werror last_word.c
./a.out "FOR PONY" | cat -e                                   →  PONY$
./a.out "this ... is sparta, then again, maybe    not" | cat -e  →  not$
./a.out "   " | cat -e                                        →  $</pre>`],
  ],
  ft_atoi: [
    ['A ideia', h`<p>Converter texto em número, como o <code>atoi</code>. Três fases:</p>
<ol><li>saltar os brancos do início (espaço, <code>\t</code>, <code>\n</code>, <code>\v</code>, <code>\f</code>, <code>\r</code>);</li><li>ler <b>um</b> sinal opcional, <code>+</code> ou <code>-</code>;</li><li>ler dígitos enquanto houver, acumulando: <code>res = res * 10 + (c - '0')</code>.</li></ol>
<table class="walk"><tr><th>lido</th><th>res</th></tr><tr><td>'4'</td><td>0·10 + 4 = 4</td></tr><tr><td>'2'</td><td>4·10 + 2 = 42</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><code>"   -42"</code> → -42; <code>"+7abc"</code> → 7 (pára no primeiro não-dígito).</li>
<li><b>Só um sinal:</b> <code>"--5"</code> e <code>"+-5"</code> dão 0.</li>
<li><b>Brancos depois do sinal</b> não são saltados: <code>"- 5"</code> dá 0.</li>
<li>Sem dígitos (<code>"abc"</code>, <code>""</code>) → 0.</li>
<li><b>INT_MIN</b> (<code>"-2147483648"</code>): acumula num <code>long</code> e só no fim multiplica pelo sinal, para não passar o limite do <code>int</code> a meio.</li></ul>`],
    ['Juntar e testar', h`<pre>int ft_atoi(const char *str)
{
    int  sign;
    long res;

    sign = 1;
    res = 0;
    while (*str == ' ' || (*str &gt;= 9 &amp;&amp; *str &lt;= 13))
        str++;
    if (*str == '-' || *str == '+')
    {
        if (*str == '-')
            sign = -1;
        str++;
    }
    while (*str &gt;= '0' &amp;&amp; *str &lt;= '9')
    {
        res = res * 10 + (*str - '0');
        str++;
    }
    return ((int)(res * sign));
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_atoi.c main.c
./a.out "  -42abc"     →  -42</pre>`],
  ],
  camel_to_snake: [
    ['A ideia', h`<p>Cada maiúscula marca o início de uma palavra nova. Trocas cada maiúscula por <code>_</code> + a mesma letra em minúscula:</p>
<pre>helloWorld  →  hello_world
hereIsACamelCaseWord  →  here_is_a_camel_case_word</pre>
<p>Não precisas de criar uma string nova: escreves logo com <code>write</code> à medida que percorres.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Maiúsculas seguidas</b> (<code>"IsA"</code>): cada uma ganha o seu <code>_</code> (<code>is_a</code>).</li>
<li>A string vem em lowerCamelCase: a primeira letra já é minúscula.</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>c = argv[1][i];
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
{
    write(1, "_", 1);
    c = c + 32;
}
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror camel_to_snake.c
./a.out "helloWorld" | cat -e     →  hello_world$</pre>`],
  ],
  do_op: [
    ['A ideia', h`<p>Uma calculadora: <code>./do_op "123" "*" "456"</code>. Convertes os números com <code>atoi</code>, olhas para o operador (<code>argv[2][0]</code>) e escreves o resultado com <code>printf("%d\n", ...)</code>.</p>
<table class="walk"><tr><th>argv[2]</th><th>conta</th></tr><tr><td>+</td><td>a + b</td></tr><tr><td>-</td><td>a - b</td></tr><tr><td>*</td><td>a * b</td></tr><tr><td>/</td><td>a / b</td></tr><tr><td>%</td><td>a % b</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><code>argc</code> diferente de 4 → só <code>\n</code>.</li>
<li>Os números podem ser negativos: <code>"1" "+" "-43"</code> → <code>-42</code>. O <code>atoi</code> trata disso.</li>
<li>A divisão é inteira: <code>9828 / 234</code> = <code>42</code>.</li>
<li>O enunciado garante entradas válidas: não precisas de tratar divisão por zero.</li></ul>`],
    ['Juntar e testar', h`<pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(int argc, char **argv)
{
    int  a;
    int  b;
    char op;

    if (argc == 4)
    {
        a = atoi(argv[1]);
        b = atoi(argv[3]);
        op = argv[2][0];
        if (op == '+')
            printf("%d", a + b);
        /* ... os outros quatro ... */
    }
    printf("\n");
    return (0);
}</pre>
<pre>gcc -Wall -Wextra -Werror do_op.c
./a.out "123" "*" 456 | cat -e     →  56088$</pre>`],
  ],
  ft_strcmp: [
    ['A ideia', h`<p>Comparar duas strings carácter a carácter. Enquanto forem iguais (e não acabarem), avanças. Na primeira diferença devolves a <b>diferença entre os dois caracteres</b>:</p>
<ul><li>0 se forem iguais;</li><li>negativo se <code>s1</code> vem antes;</li><li>positivo se <code>s1</code> vem depois.</li></ul>
<p><code>"abc"</code> vs <code>"abd"</code>: pára no índice 2 e devolve <code>'c' - 'd'</code> = -1.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Uma é prefixo da outra</b> (<code>"abc"</code> vs <code>"abcd"</code>): paras quando uma acaba; a diferença é <code>'\0' - 'd'</code>, negativa. Está certo.</li>
<li>Strings vazias: <code>"" </code> vs <code>""</code> → 0.</li>
<li>O valor exato não importa, só o sinal (o teste mostra -1, 0 ou 1).</li></ul>`],
    ['Juntar e testar', h`<pre>int ft_strcmp(char *s1, char *s2)
{
    int i;

    i = 0;
    while (s1[i] &amp;&amp; s1[i] == s2[i])
        i++;
    return ((unsigned char)s1[i] - (unsigned char)s2[i]);
}</pre>
<div class="box tip">Não precisas de testar <code>s2[i]</code> no ciclo: se <code>s1[i] == s2[i]</code> e <code>s1[i]</code> não é <code>'\0'</code>, então <code>s2[i]</code> também não é.</div>
<pre>gcc -Wall -Wextra -Werror ft_strcmp.c main.c
./a.out abc abd     →  -1</pre>`],
  ],
  ft_strcspn: [
    ['A ideia', h`<p><code>strcspn(s, reject)</code> conta quantos caracteres do início de <code>s</code> <b>não</b> estão em <code>reject</code>. Ou seja: o índice do primeiro carácter de <code>s</code> que está em <code>reject</code> (ou o comprimento de <code>s</code>, se nenhum estiver).</p>
<p><code>("hello", "lo")</code> → 2, porque o <code>'l'</code> no índice 2 é o primeiro "proibido".</p>`],
    ['Os casos que apanham', h`<ul>
<li>Nenhum carácter em comum → devolve o comprimento de <code>s</code>.</li>
<li>O primeiro carácter já está em <code>reject</code> → 0.</li>
<li><code>reject</code> vazio → comprimento de <code>s</code>.</li>
<li>O tipo de retorno é <code>size_t</code>: inclui <code>&lt;stddef.h&gt;</code> (ou <code>&lt;string.h&gt;</code>).</li></ul>`],
    ['Juntar e testar', h`<pre>size_t ft_strcspn(const char *s, const char *reject)
{
    size_t i;
    size_t j;

    i = 0;
    while (s[i])
    {
        j = 0;
        while (reject[j])
        {
            if (s[i] == reject[j])
                return (i);
            j++;
        }
        i++;
    }
    return (i);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strcspn.c main.c
./a.out hello lo     →  2</pre>`],
  ],
  ft_strdup: [
    ['A ideia', h`<p>Criar uma <b>cópia nova</b> de uma string, numa memória tua:</p>
<ol><li>medir o comprimento;</li><li>reservar <code>len + 1</code> bytes com <code>malloc</code> (o +1 é para o <code>'\0'</code>);</li><li>copiar os caracteres e o <code>'\0'</code>;</li><li>devolver o ponteiro novo.</li></ol>`],
    ['Os casos que apanham', h`<ul>
<li><b>Esquecer o +1:</b> o <code>'\0'</code> fica fora do bloco. O grademe deste site vigia a memória e apanha isto como "escreveste para lá do fim de um bloco".</li>
<li><b>Esquecer o <code>'\0'</code>:</b> um bloco novo vem com lixo, por isso a cópia sai com caracteres estranhos no fim.</li>
<li><b>Se o <code>malloc</code> falhar</b> devolve <code>NULL</code>.</li>
<li>Devolver <code>src</code> não é uma cópia: o teste verifica que o ponteiro é novo.</li></ul>`],
    ['Juntar e testar', h`<pre>char *ft_strdup(char *src)
{
    char *dup;
    int  len;
    int  i;

    len = 0;
    while (src[len])
        len++;
    dup = malloc(len + 1);
    if (!dup)
        return (NULL);
    i = 0;
    while (i &lt;= len)          /* &lt;= copia também o '\0' */
    {
        dup[i] = src[i];
        i++;
    }
    return (dup);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strdup.c main.c
./a.out "42 Lisboa"     →  42 Lisboa|ok</pre>`],
  ],
  ft_strpbrk: [
    ['A ideia', h`<p><code>strpbrk(s1, s2)</code> procura em <code>s1</code> o primeiro carácter que pertença a <code>s2</code> e devolve um <b>ponteiro</b> para ele. Se não houver nenhum, devolve <code>NULL</code>.</p>
<p><code>("hello world", "ow")</code> → ponteiro para o <code>'o'</code> de hell<b>o</b> (posição 4).</p>`],
    ['Os casos que apanham', h`<ul>
<li>Nenhum carácter em comum → <code>NULL</code>, não um ponteiro para o <code>'\0'</code>.</li>
<li>Devolves um ponteiro <b>para dentro de <code>s1</code></b>, não uma cópia.</li>
<li>Como <code>s1</code> é <code>const char *</code> e o retorno é <code>char *</code>, faz o cast: <code>(char *)s1</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>char *ft_strpbrk(const char *s1, const char *s2)
{
    int i;

    while (*s1)
    {
        i = 0;
        while (s2[i])
        {
            if (*s1 == s2[i])
                return ((char *)s1);
            i++;
        }
        s1++;
    }
    return (NULL);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strpbrk.c main.c
./a.out "hello world" ow     →  posição 4: "o world"</pre>`],
  ],
  ft_strrev: [
    ['A ideia', h`<p>Inverter a string <b>no próprio sítio</b>, sem outra string. Usa dois índices, um no início e outro no fim, troca os caracteres e aproxima-os até se cruzarem:</p>
<table class="walk"><tr><th>passo</th><th>string</th></tr><tr><td>início</td><td>hello</td></tr><tr><td>troca 0↔4</td><td>oellh</td></tr><tr><td>troca 1↔3</td><td>olleh</td></tr><tr><td>2 = 2: pára</td><td>olleh</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li>O fim é <code>len - 1</code> (em <code>len</code> está o <code>'\0'</code>, que não se mexe).</li>
<li>Pára quando <code>i &gt;= j</code>: se continuasses, voltavas a trocar e ficava como estava.</li>
<li>Devolve o ponteiro recebido (<code>str</code>).</li>
<li>String vazia ou com 1 carácter: não há nada a trocar.</li></ul>`],
    ['Juntar e testar', h`<pre>char *ft_strrev(char *str)
{
    int  i;
    int  j;
    char tmp;

    j = 0;
    while (str[j])
        j++;
    j--;
    i = 0;
    while (i &lt; j)
    {
        tmp = str[i];
        str[i] = str[j];
        str[j] = tmp;
        i++;
        j--;
    }
    return (str);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strrev.c main.c
./a.out hello     →  olleh|ok</pre>`],
  ],
  ft_strspn: [
    ['A ideia', h`<p>O contrário do <code>strcspn</code>: <code>strspn(s, accept)</code> conta quantos caracteres do início de <code>s</code> <b>estão todos</b> em <code>accept</code>. Pára no primeiro que não está.</p>
<p><code>("aabbcd", "ab")</code> → 4: <code>a a b b</code> estão em "ab", o <code>c</code> não.</p>`],
    ['Os casos que apanham', h`<ul>
<li>O primeiro carácter já não está em <code>accept</code> → 0.</li>
<li>Todos estão → devolve o comprimento de <code>s</code>.</li>
<li>A ordem em <code>accept</code> não importa: <code>("hello", "leh")</code> → 4.</li></ul>`],
    ['Juntar e testar', h`<pre>size_t ft_strspn(const char *s, const char *accept)
{
    size_t i;
    size_t j;

    i = 0;
    while (s[i])
    {
        j = 0;
        while (accept[j] &amp;&amp; accept[j] != s[i])
            j++;
        if (!accept[j])          /* chegou ao fim: não está */
            return (i);
        i++;
    }
    return (i);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strspn.c main.c
./a.out aabbcd ab     →  4</pre>`],
  ],
  is_power_of_2: [
    ['A ideia', h`<p>As potências de 2 são 1, 2, 4, 8, 16… Em binário têm <b>um só bit a 1</b>:</p>
<table class="walk"><tr><th>n</th><th>binário</th></tr><tr><td>8</td><td>1000</td></tr><tr><td>7</td><td>0111</td></tr><tr><td>8 &amp; 7</td><td>0000</td></tr></table>
<p>Tirar 1 a uma potência de 2 apaga esse bit e acende todos os de baixo. Por isso <code>n &amp; (n - 1)</code> dá 0 só para potências de 2.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>0 não é potência de 2</b>, mas <code>0 &amp; (0 - 1)</code> também dá 0. Trata o 0 à parte.</li>
<li><b>1 é</b> (2⁰).</li>
<li>O parâmetro é <code>unsigned int</code>: 2147483648 (2³¹) também é.</li></ul>
<div class="box tip">Sem truques de bits também dá: enquanto <code>n</code> for par, divide por 2; no fim, é potência de 2 se sobrar 1.</div>`],
    ['Juntar e testar', h`<pre>int is_power_of_2(unsigned int n)
{
    if (n == 0)
        return (0);
    return ((n &amp; (n - 1)) == 0);
}</pre>
<pre>gcc -Wall -Wextra -Werror is_power_of_2.c main.c
./a.out 64     →  1
./a.out 0      →  0</pre>`],
  ],
  max: [
    ['A ideia', h`<p>Procurar o maior valor de um array. Começa por assumir que o maior é o primeiro, e percorre os restantes: sempre que encontras um maior, guardas esse.</p>
<table class="walk"><tr><th>tab</th><td>1</td><td>5</td><td>3</td></tr><tr><th>maior até aqui</th><td>1</td><td>5</td><td>5</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>Array vazio</b> (<code>len == 0</code>): devolve 0 e <b>não</b> leias <code>tab[0]</code>.</li>
<li><b>Todos negativos</b> (<code>-5 -2 -9</code>): se começasses com <code>res = 0</code>, devolvias 0, que nem está no array. Começa com <code>tab[0]</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>int max(int *tab, unsigned int len)
{
    unsigned int i;
    int          res;

    if (len == 0)
        return (0);
    res = tab[0];
    i = 1;
    while (i &lt; len)
    {
        if (tab[i] &gt; res)
            res = tab[i];
        i++;
    }
    return (res);
}</pre>
<pre>gcc -Wall -Wextra -Werror max.c main.c
./a.out 1 5 3     →  5
./a.out           →  0</pre>`],
  ],
  print_bits: [
    ['A ideia', h`<p>Escrever os 8 bits de um byte, do mais significativo (bit 7) para o menos (bit 0). Para saber o bit <code>i</code>: desloca o byte <code>i</code> posições para a direita e olha para o último bit.</p>
<pre>(octet &gt;&gt; i) &amp; 1      /* 0 ou 1 */</pre>
<p>Para 2 (<code>00000010</code>): só <code>i = 1</code> dá 1.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Sempre 8 dígitos</b>, com os zeros à esquerda: 0 → <code>00000000</code>.</li>
<li><b>Sem <code>\n</code></b> no fim (o enunciado diz-o em maiúsculas). O <code>\n</code> dos testes vem do <code>main.c</code>.</li>
<li>255 → <code>11111111</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>void print_bits(unsigned char octet)
{
    int  i;
    char c;

    i = 7;
    while (i &gt;= 0)
    {
        c = ((octet &gt;&gt; i) &amp; 1) + '0';
        write(1, &amp;c, 1);
        i--;
    }
}</pre>
<pre>gcc -Wall -Wextra -Werror print_bits.c main.c
./a.out 2       →  00000010
./a.out 255     →  11111111</pre>`],
  ],
  reverse_bits: [
    ['A ideia', h`<p>Inverter a ordem dos 8 bits: o bit 0 passa a bit 7, o 1 a 6, e assim por diante. <code>0010 0110</code> → <code>0110 0100</code>.</p>
<p>Faz-se num ciclo de 8 voltas: tira o último bit de <code>octet</code> e empurra-o para o resultado pela direita.</p>
<pre>res = (res &lt;&lt; 1) | (octet &amp; 1);   /* entra o bit */
octet = octet &gt;&gt; 1;               /* próximo bit */</pre>`],
    ['Os casos que apanham', h`<ul>
<li><b>São sempre 8 voltas</b>, mesmo que <code>octet</code> fique 0 antes: 1 (<code>00000001</code>) tem de dar 128 (<code>10000000</code>).</li>
<li>Devolves o valor; não escreves nada.</li>
<li>Usa <code>unsigned char</code> para o resultado.</li></ul>`],
    ['Juntar e testar', h`<pre>unsigned char reverse_bits(unsigned char octet)
{
    unsigned char res;
    int           i;

    res = 0;
    i = 0;
    while (i &lt; 8)
    {
        res = (res &lt;&lt; 1) | (octet &amp; 1);
        octet = octet &gt;&gt; 1;
        i++;
    }
    return (res);
}</pre>
<pre>gcc -Wall -Wextra -Werror reverse_bits.c main.c
./a.out 38     →  01100100 (100)</pre>`],
  ],
  snake_to_camel: [
    ['A ideia', h`<p>O contrário do camel_to_snake: cada <code>_</code> desaparece e a letra a seguir passa a maiúscula.</p>
<pre>hello_world  →  helloWorld</pre>
<p>Percorre a string; quando encontras <code>_</code>, avanças para a letra seguinte e escreve-la em maiúscula.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Não escrevas o <code>_</code>.</li>
<li>A letra depois do <code>_</code> vem em minúscula: <code>c - 32</code> (ou <code>c - 'a' + 'A'</code>).</li>
<li>Argumentos errados → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>while (s[i])
{
    if (s[i] == '_' &amp;&amp; s[i + 1])
    {
        i++;
        c = s[i] - 32;
        write(1, &amp;c, 1);
    }
    else
        write(1, &amp;s[i], 1);
    i++;
}</pre>
<pre>gcc -Wall -Wextra -Werror snake_to_camel.c
./a.out "here_is_a_snake_case_word"     →  hereIsASnakeCaseWord</pre>`],
  ],
  swap_bits: [
    ['A ideia', h`<p>Trocar as duas metades do byte: os 4 bits da esquerda passam para a direita e vice-versa. <code>0100 0001</code> → <code>0001 0100</code>.</p>
<pre>(octet &gt;&gt; 4)    /* a metade da esquerda vai para a direita */
(octet &lt;&lt; 4)    /* a metade da direita vai para a esquerda */</pre>
<p>Junta as duas com <code>|</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><code>octet &lt;&lt; 4</code> passa a ter mais de 8 bits (é promovido a <code>int</code>). Como devolves um <code>unsigned char</code>, os bits a mais caem fora. Está certo.</li>
<li>Devolves o valor; não escreves nada.</li></ul>`],
    ['Juntar e testar', h`<pre>unsigned char swap_bits(unsigned char octet)
{
    return ((octet &gt;&gt; 4) | (octet &lt;&lt; 4));
}</pre>
<pre>gcc -Wall -Wextra -Werror swap_bits.c main.c
./a.out 65     →  00010100 (20)</pre>`],
  ],
  union: [
    ['A ideia', h`<p>Escrever, sem repetir, todos os caracteres que aparecem em <b>qualquer</b> das duas strings, pela ordem em que aparecem: primeiro os de <code>s1</code>, depois os de <code>s2</code>.</p>
<p>Uma tabela "já escrevi este carácter?" resolve tudo:</p>
<pre>int seen[256] = {0};</pre>
<p>Para cada carácter de <code>s1</code> e depois de <code>s2</code>: se <code>seen[c]</code> é 0, escreve-o e marca <code>seen[c] = 1</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Usa <code>(unsigned char)</code> como índice: caracteres acima de 127 seriam negativos num <code>char</code>.</li>
<li><code>argc</code> diferente de 3 → só <code>\n</code>.</li>
<li>Repetidos dentro da mesma string também só saem uma vez.</li></ul>`],
    ['Juntar e testar', h`<pre>void put_new(char *s, int *seen)
{
    while (*s)
    {
        if (!seen[(unsigned char)*s])
        {
            seen[(unsigned char)*s] = 1;
            write(1, s, 1);
        }
        s++;
    }
}
/* no main: put_new(argv[1], seen); put_new(argv[2], seen); */</pre>
<pre>gcc -Wall -Wextra -Werror union.c
./a.out zpadinton "paqefwtdjetyiytjneytjoeyjnejeyj" | cat -e   →  zpadintoqefwjy$</pre>`],
  ],
  wdmatch: [
    ['A ideia', h`<p>Dá para escrever <code>s1</code> escolhendo caracteres de <code>s2</code>, sem mudar a ordem? Percorre <code>s2</code> uma vez com um cursor em <code>s1</code>: sempre que <code>s2[j]</code> é o carácter que procuras (<code>s1[i]</code>), avanças <code>i</code>.</p>
<p>Se no fim <code>i</code> chegou ao fim de <code>s1</code>, encontraste todos → escreve <code>s1</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li>A ordem conta: <code>"faya"</code> em <code>"...bred"</code> falha porque o último <code>a</code> não aparece depois do <code>y</code>.</li>
<li>Se falhar, escreve só <code>\n</code>.</li>
<li><code>argc</code> diferente de 3 → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>i = 0;
j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}
if (!s1[i])                 /* chegámos ao fim de s1 */
    write(1, s1, i);</pre>
<pre>gcc -Wall -Wextra -Werror wdmatch.c
./a.out "faya" "fgvvfdxcacpolhyghbreda" | cat -e   →  faya$
./a.out "faya" "fgvvfdxcacpolhyghbred" | cat -e    →  $</pre>`],
  ],
  epur_str: [
    ['A ideia', h`<p>Escrever as palavras separadas por <b>exatamente um espaço</b>, sem brancos no início nem no fim.</p>
<p>O truque: só escreves um espaço <b>antes</b> de uma palavra, e só se já tiveres escrito outra antes. Assim nunca sobra espaço no fim.</p>
<pre>"  this   time  "  →  "this time"</pre>`],
    ['Os casos que apanham', h`<ul>
<li>Espaços e tabs, no início, no meio e no fim.</li>
<li>String só com brancos ou vazia → só <code>\n</code>.</li>
<li><code>argc</code> diferente de 2 → só <code>\n</code>.</li>
<li>Pontuação colada faz parte da palavra (<code>"complex ."</code> tem duas palavras: <code>complex</code> e <code>.</code>).</li></ul>`],
    ['Passo a passo', h`<p>Um ciclo que, a cada volta, salta brancos e depois escreve uma palavra inteira:</p>
<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\t')
        i++;                         /* saltar brancos */
    if (!s[i])
        break;                       /* só havia brancos no fim */
    if (!first)
        write(1, " ", 1);            /* separador antes da palavra */
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
        write(1, &amp;s[i++], 1);
    first = 0;
}</pre>`],
    ['Juntar e testar', h`<pre>gcc -Wall -Wextra -Werror epur_str.c
./a.out " this        time it      will     be    more complex  . " | cat -e
→  this time it will be more complex .$
./a.out "   " | cat -e     →  $</pre>
<div class="box tip">O <code>expand_str</code> é igual, só muda o separador (três espaços em vez de um).</div>`],
  ],
  pgcd: [
    ['A ideia', h`<p>O máximo divisor comum (MDC) de dois números é o maior número que divide os dois. Há duas formas:</p>
<ul><li><b>Tentar todos:</b> começa em <code>min(a, b)</code> e desce até encontrar um <code>d</code> que divida os dois.</li>
<li><b>Algoritmo de Euclides</b> (rápido): troca <code>(a, b)</code> por <code>(b, a % b)</code> até <code>b</code> ser 0; o MDC é <code>a</code>.</li></ul>
<table class="walk"><tr><th>a</th><th>b</th></tr><tr><td>42</td><td>10</td></tr><tr><td>10</td><td>2</td></tr><tr><td>2</td><td>0 → MDC = 2</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><code>argc</code> diferente de 3 → só <code>\n</code>.</li>
<li>Números primos entre si dão 1 (<code>17 3</code>).</li>
<li>Números grandes (perto de 2147483647): "tentar todos" pode demorar demasiado. Euclides é sempre rápido.</li></ul>`],
    ['Juntar e testar', h`<pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(int argc, char **argv)
{
    int a;
    int b;
    int r;

    if (argc == 3)
    {
        a = atoi(argv[1]);
        b = atoi(argv[2]);
        while (b != 0)
        {
            r = a % b;
            a = b;
            b = r;
        }
        printf("%d", a);
    }
    printf("\n");
    return (0);
}</pre>
<pre>gcc -Wall -Wextra -Werror pgcd.c
./a.out 42 10     →  2</pre>`],
  ],
  ft_range: [
    ['A ideia', h`<p>Criar com <code>malloc</code> um array com todos os inteiros de <code>start</code> a <code>end</code>, os dois incluídos, e devolvê-lo.</p>
<ol><li>Tamanho: <code>|end - start| + 1</code>.</li><li>Direção: se <code>start &lt;= end</code>, sobes (+1); senão desces (−1).</li></ol>
<p><code>(0, -3)</code> → tamanho 4, desce: <code>0 -1 -2 -3</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>O +1 no tamanho:</b> <code>(0, 0)</code> tem um elemento, não zero.</li>
<li><b>Ordem decrescente:</b> <code>start &gt; end</code> é válido e o array desce.</li>
<li>Verifica se o <code>malloc</code> devolveu <code>NULL</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>int *ft_range(int start, int end)
{
    int *tab;
    int n;
    int step;
    int i;

    n = (end &gt;= start ? end - start : start - end) + 1;
    step = (end &gt;= start ? 1 : -1);
    tab = malloc(sizeof(int) * n);
    if (!tab)
        return (NULL);
    i = 0;
    while (i &lt; n)
    {
        tab[i] = start + i * step;
        i++;
    }
    return (tab);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_range.c main.c
./a.out -1 2     →  -1 0 1 2</pre>`],
  ],
  add_prime_sum: [
    ['A ideia', h`<p>Somar todos os primos de 2 até <code>n</code>. Precisas de duas peças:</p>
<ol><li><b>é primo?</b> um número <code>p &gt;= 2</code> é primo se nenhum <code>d</code> entre 2 e <code>p - 1</code> o divide (basta ir até <code>d * d &lt;= p</code>);</li>
<li><b>converter e escrever</b> números só com <code>write</code>: um <code>atoi</code> e um <code>put_nbr</code> teus.</li></ol>
<p><code>n = 7</code>: 2 + 3 + 5 + 7 = 17.</p>`],
    ['Os casos que apanham', h`<ul>
<li><code>argc</code> diferente de 2 → <code>0</code> e <code>\n</code> (não só <code>\n</code>!).</li>
<li>Número não positivo (<code>0</code>, <code>-5</code>) → <code>0</code>.</li>
<li><b>1 não é primo:</b> <code>n = 1</code> → 0.</li>
<li>Só podes usar <code>write</code> e <code>exit</code>: nada de <code>atoi</code> nem <code>printf</code> da biblioteca.</li></ul>`],
    ['Passo a passo', h`<pre>int is_prime(int p)
{
    int d;

    if (p &lt; 2)
        return (0);
    d = 2;
    while (d * d &lt;= p)
    {
        if (p % d == 0)
            return (0);
        d++;
    }
    return (1);
}</pre>
<p>O <code>put_nbr</code> é o mesmo do fizzbuzz. O teu <code>ft_atoi</code> pode ser simples: só dígitos (se houver um <code>-</code>, o número não é positivo).</p>`],
    ['Juntar e testar', h`<pre>sum = 0;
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
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror add_prime_sum.c
./a.out 5 | cat -e     →  10$
./a.out | cat -e       →  0$</pre>`],
  ],
  expand_str: [
    ['A ideia', h`<p>Igual ao epur_str, mas as palavras ficam separadas por <b>três espaços</b>. Escreves o separador antes de cada palavra, menos da primeira, para não sobrar nada no fim.</p>
<pre>" this   time it "  →  "this   time   it"</pre>`],
    ['Os casos que apanham', h`<ul>
<li>Brancos no início e no fim desaparecem.</li>
<li>Vários brancos seguidos contam como um só separador.</li>
<li>Sem palavras, ou <code>argc</code> diferente de 2 → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\t')
        i++;
    if (!s[i])
        break;
    if (!first)
        write(1, "   ", 3);
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
        write(1, &amp;s[i++], 1);
    first = 0;
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror expand_str.c
./a.out "See? It's easy" | cat -e     →  See?   It's   easy$</pre>`],
  ],
  ft_atoi_base: [
    ['A ideia', h`<p>Como o <code>ft_atoi</code>, mas na base <code>str_base</code> (2 a 16): em vez de <code>res * 10</code> fazes <code>res * base</code>, e cada carácter tem um valor:</p>
<table class="walk"><tr><th>carácter</th><th>valor</th></tr><tr><td>'0' … '9'</td><td>c - '0'</td></tr><tr><td>'a' … 'f'</td><td>c - 'a' + 10</td></tr><tr><td>'A' … 'F'</td><td>c - 'A' + 10</td></tr></table>
<p><code>"ff"</code> base 16: 15·16 + 15 = 255.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>O valor tem de ser menor que a base:</b> em base 4, <code>'5'</code> não é um dígito e a conversão pára aí.</li>
<li><b>O <code>-</code> só conta no início</b> (<code>"-ff"</code> → -255).</li>
<li>Maiúsculas e minúsculas valem o mesmo.</li>
<li>Pára no primeiro carácter inválido.</li></ul>`],
    ['Passo a passo', h`<pre>int digit(char c)
{
    if (c &gt;= '0' &amp;&amp; c &lt;= '9')
        return (c - '0');
    if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
        return (c - 'a' + 10);
    if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
        return (c - 'A' + 10);
    return (-1);
}</pre>
<p>Com isto, o ciclo principal é:</p>
<pre>while ((d = digit(str[i])) &gt;= 0 &amp;&amp; d &lt; str_base)
{
    res = res * str_base + d;
    i++;
}</pre>`],
    ['Juntar e testar', h`<pre>int ft_atoi_base(const char *str, int str_base)
{
    int i;
    int sign;
    int res;
    int d;

    i = 0;
    sign = 1;
    res = 0;
    if (str[i] == '-')
    {
        sign = -1;
        i++;
    }
    /* o ciclo do passo anterior */
    return (res * sign);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_atoi_base.c main.c
./a.out 12fdb3 16     →  1244595
./a.out -101 2        →  -5</pre>`],
  ],
  ft_list_size: [
    ['A ideia', h`<p>Uma lista ligada é uma corrente de elementos: cada um tem <code>data</code> e um ponteiro <code>next</code> para o seguinte. O último tem <code>next == NULL</code>.</p>
<pre>begin → [a|•] → [b|•] → [c|NULL]</pre>
<p>Para contar: um ponteiro começa em <code>begin_list</code> e avança com <code>cur = cur-&gt;next</code> até ser <code>NULL</code>, contando os passos.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Lista vazia</b> (<code>begin_list == NULL</code>) → 0. O ciclo <code>while (cur)</code> trata disto sozinho.</li>
<li>Tens de entregar também o <code>ft_list.h</code> com a estrutura do enunciado (neste site já existe na pasta).</li>
<li>Não alteres a lista: só a percorres.</li></ul>`],
    ['Juntar e testar', h`<pre>#include "ft_list.h"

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
<div class="box tip">Podes avançar o próprio <code>begin_list</code>: é uma cópia local do ponteiro, quem chamou não perde a lista.</div>
<pre>gcc -Wall -Wextra -Werror ft_list_size.c main.c
./a.out a b c     →  3</pre>`],
  ],
  ft_rrange: [
    ['A ideia', h`<p>Igual ao <code>ft_range</code>, mas o array começa em <code>end</code> e vai até <code>start</code>.</p>
<p><code>(1, 3)</code> → <code>3 2 1</code>; <code>(0, -3)</code> → <code>-3 -2 -1 0</code>.</p>
<p>Tamanho: <code>|end - start| + 1</code>. Direção: de <code>end</code> em direção a <code>start</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><code>(0, 0)</code> → um elemento.</li>
<li>Se <code>end &gt; start</code> desces; se <code>end &lt; start</code> sobes.</li>
<li>Verifica o <code>malloc</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>int *ft_rrange(int start, int end)
{
    int *tab;
    int n;
    int step;
    int i;

    n = (end &gt;= start ? end - start : start - end) + 1;
    step = (end &gt;= start ? -1 : 1);       /* de end para start */
    tab = malloc(sizeof(int) * n);
    if (!tab)
        return (NULL);
    i = 0;
    while (i &lt; n)
    {
        tab[i] = end + i * step;
        i++;
    }
    return (tab);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_rrange.c main.c
./a.out -1 2     →  2 1 0 -1</pre>`],
  ],
  hidenp: [
    ['A ideia', h`<p><code>s1</code> está "escondida" em <code>s2</code> se encontras os caracteres de <code>s1</code> em <code>s2</code>, pela mesma ordem, podendo haver outros pelo meio. É o mesmo algoritmo do wdmatch:</p>
<pre>i = 0; j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}</pre>
<p>Se <code>s1[i]</code> chegou a <code>'\0'</code>, escreves <code>1</code>; senão <code>0</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>String vazia</b> está escondida em qualquer string → <code>1</code>.</li>
<li>A ordem conta: <code>"abc"</code> em <code>"btarc"</code> → <code>0</code>.</li>
<li><code>argc</code> diferente de 3 → só <code>\n</code> (sem 0 nem 1).</li></ul>`],
    ['Juntar e testar', h`<pre>if (argc == 3)
{
    /* o ciclo de cima */
    write(1, s1[i] ? "0" : "1", 1);
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror hidenp.c
./a.out "abc" "2altrb53c.sse" | cat -e     →  1$
./a.out "abc" "btarc" | cat -e             →  0$</pre>`],
  ],
  lcm: [
    ['A ideia', h`<p>O mínimo múltiplo comum (MMC) é o menor número que é múltiplo dos dois. A forma mais segura:</p>
<ol><li>calcula o MDC com Euclides (vê o pgcd);</li><li>MMC = <code>a / mdc * b</code>.</li></ol>
<p><code>lcm(4, 6)</code>: MDC = 2, MMC = 4 / 2 · 6 = 12.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>Se algum for 0</b>, o resultado é 0 (e evitas dividir por zero).</li>
<li><b>Divide antes de multiplicar</b> (<code>a / mdc * b</code>): <code>a * b</code> primeiro pode passar o limite do <code>unsigned int</code>.</li>
<li>Primos entre si: MMC = <code>a * b</code> (3 e 5 → 15).</li></ul>`],
    ['Juntar e testar', h`<pre>unsigned int lcm(unsigned int a, unsigned int b)
{
    unsigned int x;
    unsigned int y;
    unsigned int r;

    if (a == 0 || b == 0)
        return (0);
    x = a;
    y = b;
    while (y)
    {
        r = x % y;
        x = y;
        y = r;
    }
    return (a / x * b);
}</pre>
<pre>gcc -Wall -Wextra -Werror lcm.c main.c
./a.out 4 6     →  12</pre>`],
  ],
  paramsum: [
    ['A ideia', h`<p>Escrever quantos argumentos o programa recebeu. Esse número é <code>argc - 1</code> (o <code>argc</code> conta também o nome do programa).</p>
<p>A única dificuldade é escrever um número só com <code>write</code>: usa o <code>put_nbr</code> recursivo.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Sem argumentos → <code>0</code> e <code>\n</code>.</li>
<li>Argumentos vazios (<code>""</code>) também contam.</li>
<li>Mais de 9 argumentos: o número tem dois dígitos. Se escreveres só <code>argc - 1 + '0'</code>, falha a partir de 10.</li></ul>`],
    ['Juntar e testar', h`<pre>void put_nbr(int n)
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
    write(1, "\n", 1);
    return (0);
}</pre>
<div class="box tip"><code>(void)argv;</code> evita o erro de "parâmetro não usado" com <code>-Werror</code>.</div>
<pre>gcc -Wall -Wextra -Werror paramsum.c
./a.out 1 2 3 5 7 24     →  6</pre>`],
  ],
  print_hex: [
    ['A ideia', h`<p>Converter um número decimal (em texto) para hexadecimal em minúsculas. Duas peças:</p>
<ol><li>um <code>atoi</code> teu (só tens <code>write</code>);</li><li>um <code>put_hex</code> recursivo, igual ao <code>put_nbr</code> mas com base 16 e os dígitos tirados de <code>"0123456789abcdef"</code>.</li></ol>
<p>255 → 255 / 16 = 15 (<code>f</code>), resto 15 (<code>f</code>) → <code>ff</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li>0 → <code>0</code>.</li>
<li><code>argc</code> diferente de 2 → só <code>\n</code>.</li>
<li>Números grandes (até 2147483647): usa <code>unsigned int</code> ou <code>int</code> positivo, sem problema.</li></ul>`],
    ['Juntar e testar', h`<pre>void put_hex(unsigned int n)
{
    if (n &gt;= 16)
        put_hex(n / 16);
    write(1, &amp;"0123456789abcdef"[n % 16], 1);
}</pre>
<div class="box tip"><code>"0123456789abcdef"[n % 16]</code> é o carácter na posição <code>n % 16</code> dessa string: uma tabela de conversão numa só expressão.</div>
<pre>gcc -Wall -Wextra -Werror print_hex.c
./a.out 5156454 | cat -e     →  4eae66$</pre>`],
  ],
  rstr_capitalizer: [
    ['A ideia', h`<p>Para cada argumento: tudo em minúsculas, menos a <b>última letra de cada palavra</b>, que fica maiúscula.</p>
<p>Como saber se é a última? Um carácter é fim de palavra se o <b>seguinte</b> é espaço, tab ou <code>'\0'</code>.</p>
<pre>"a FiRSt LiTTlE TESt"  →  "A firsT littlE tesT"</pre>`],
    ['Os casos que apanham', h`<ul>
<li><b>Vários argumentos:</b> cada um sai na sua linha.</li>
<li>Sem argumentos → só <code>\n</code>.</li>
<li>Uma palavra de uma letra fica maiúscula (é a última dela).</li>
<li>Só letras mudam: <code>1239809147801</code> fica igual.</li></ul>`],
    ['Passo a passo', h`<pre>void rcap(char *s)
{
    int  i;
    char c;

    i = 0;
    while (s[i])
    {
        c = s[i];
        if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
            c += 32;                              /* tudo minúscula */
        if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
            &amp;&amp; (s[i + 1] == ' ' || s[i + 1] == '\t' || !s[i + 1]))
            c -= 32;                              /* fim de palavra */
        write(1, &amp;c, 1);
        i++;
    }
    write(1, "\n", 1);
}</pre>`],
    ['Juntar e testar', h`<pre>if (argc == 1)
    write(1, "\n", 1);
i = 1;
while (i &lt; argc)
    rcap(argv[i++]);</pre>
<pre>gcc -Wall -Wextra -Werror rstr_capitalizer.c
./a.out "a FiRSt LiTTlE TESt" | cat -e     →  A firsT littlE tesT$</pre>`],
  ],
  str_capitalizer: [
    ['A ideia', h`<p>Para cada argumento: tudo em minúsculas, menos a <b>primeira letra de cada palavra</b>, que fica maiúscula.</p>
<p>Um carácter é início de palavra se é o primeiro da string ou se o <b>anterior</b> é espaço ou tab.</p>
<pre>"a FiRSt LiTTlE TESt"  →  "A First Little Test"</pre>`],
    ['Os casos que apanham', h`<ul>
<li>Vários argumentos: um por linha. Sem argumentos → só <code>\n</code>.</li>
<li><b>Se o início da palavra não é letra</b>, nada fica maiúsculo nessa palavra: <code>"__SecONd"</code> → <code>"__second"</code>.</li>
<li>Números ficam iguais.</li></ul>`],
    ['Passo a passo', h`<pre>void cap(char *s)
{
    int  i;
    char c;

    i = 0;
    while (s[i])
    {
        c = s[i];
        if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
            c += 32;
        if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
            &amp;&amp; (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\t'))
            c -= 32;
        write(1, &amp;c, 1);
        i++;
    }
    write(1, "\n", 1);
}</pre>
<div class="box trap"><b>Armadilha:</b> testa <code>i == 0</code> antes de ler <code>s[i - 1]</code>, senão lês fora da string.</div>`],
    ['Juntar e testar', h`<pre>if (argc == 1)
    write(1, "\n", 1);
i = 1;
while (i &lt; argc)
    cap(argv[i++]);</pre>
<pre>gcc -Wall -Wextra -Werror str_capitalizer.c
./a.out "a FiRSt LiTTlE TESt" | cat -e     →  A First Little Test$</pre>`],
  ],
  tab_mult: [
    ['A ideia', h`<p>A tabuada do número dado, de 1 a 9, uma linha por multiplicação, no formato exato:</p>
<pre>1 x 9 = 9
2 x 9 = 18
...
9 x 9 = 81</pre>
<p>Só tens <code>write</code>: precisas de um <code>atoi</code> e de um <code>put_nbr</code> teus.</p>`],
    ['Os casos que apanham', h`<ul>
<li><b>O formato:</b> um espaço de cada lado do <code>x</code> e do <code>=</code>. Usa <code>write(1, " x ", 3)</code> e <code>write(1, " = ", 3)</code>.</li>
<li><b>Vai até 9, inclusive</b> (<code>i &lt;= 9</code>).</li>
<li>Sem argumentos → só <code>\n</code>.</li>
<li>O número vezes 9 cabe num <code>int</code> (garantido pelo enunciado).</li></ul>`],
    ['Juntar e testar', h`<pre>if (argc != 2)
    return (write(1, "\n", 1), 0);
n = ft_atoi(argv[1]);
i = 1;
while (i &lt;= 9)
{
    put_nbr(i);
    write(1, " x ", 3);
    put_nbr(n);
    write(1, " = ", 3);
    put_nbr(i * n);
    write(1, "\n", 1);
    i++;
}</pre>
<pre>gcc -Wall -Wextra -Werror tab_mult.c
./a.out 19     (vê a última linha: 9 x 19 = 171)</pre>`],
  ],
  ft_itoa: [
    ['A ideia', h`<p>O contrário do <code>atoi</code>: transformar um <code>int</code> numa string nova (com <code>malloc</code>).</p>
<ol><li><b>Contar os caracteres:</b> quantos dígitos, mais 1 para o <code>-</code> se for negativo.</li>
<li><b>Reservar</b> <code>len + 1</code> bytes (o +1 é o <code>'\0'</code>).</li>
<li><b>Preencher do fim para o início:</b> <code>n % 10</code> dá o último dígito, <code>n / 10</code> tira-o.</li></ol>
<p>Exemplo com <code>-42</code> (<code>len</code> = 3):</p>
<table class="walk"><tr><th>n (sem sinal)</th><th>escreve</th></tr><tr><td>—</td><td>s[3] = '\0'</td></tr><tr><td>42</td><td>s[2] = '2'</td></tr><tr><td>4</td><td>s[1] = '4'</td></tr><tr><td>0</td><td>s[0] = '-'</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>0:</b> tem 1 dígito. Um ciclo <code>while (n)</code> conta 0 dígitos e devolve uma string vazia.</li>
<li><b>INT_MIN</b> (-2147483648): <code>-n</code> não cabe num <code>int</code>. Copia para um <code>long</code> antes de trocar o sinal.</li>
<li>Esquecer o <code>'\0'</code> ou o +1 no <code>malloc</code> (o grademe daqui apanha os dois).</li></ul>`],
    ['Passo a passo', h`<pre>char *ft_itoa(int nbr)
{
    long n;
    int  len;
    char *s;

    n = nbr;
    len = (n &lt;= 0);              /* 1 para o '-' ou para o "0" */
    while (n)
    {
        n /= 10;
        len++;
    }
    s = malloc(len + 1);
    if (!s)
        return (NULL);
    s[len] = '\0';
    n = nbr;
    if (n &lt; 0)
        n = -n;
    /* preencher, ver o passo seguinte */
}</pre>`],
    ['Juntar e testar', h`<pre>    while (len &gt; 0)
    {
        s[--len] = n % 10 + '0';
        n /= 10;
    }
    if (nbr &lt; 0)
        s[0] = '-';
    return (s);</pre>
<div class="box tip">Para 0, o ciclo escreve <code>'0'</code> na posição 0, porque <code>len</code> começou em 1.</div>
<pre>gcc -Wall -Wextra -Werror ft_itoa.c main.c
./a.out -2147483648     →  -2147483648
./a.out 0               →  0</pre>`],
  ],
  ft_split: [
    ['A ideia', h`<p>Partir uma string em palavras e devolver um array de strings, terminado por <code>NULL</code>:</p>
<pre>"  hello   world "  →  { "hello", "world", NULL }</pre>
<p>Três fases:</p>
<ol><li>contar as palavras, para saber o tamanho do array (+1 para o <code>NULL</code>);</li><li>para cada palavra, reservar <code>len + 1</code> e copiá-la;</li><li>pôr <code>NULL</code> no fim.</li></ol>`],
    ['Os casos que apanham', h`<ul>
<li>Os separadores são espaço, tab <b>e</b> <code>\n</code>.</li>
<li>Separadores no início, no fim e repetidos não criam palavras vazias.</li>
<li>String vazia ou só com espaços → um array só com <code>NULL</code> (reservas 1 ponteiro).</li>
<li>Cada palavra precisa do seu <code>'\0'</code>.</li></ul>`],
    ['Contar e copiar', h`<pre>int is_sep(char c)
{
    return (c == ' ' || c == '\t' || c == '\n');
}

int count_words(char *s)
{
    int n;

    n = 0;
    while (*s)
    {
        while (*s &amp;&amp; is_sep(*s))
            s++;
        if (*s)
            n++;
        while (*s &amp;&amp; !is_sep(*s))
            s++;
    }
    return (n);
}</pre>
<p>Para copiar uma palavra: guarda onde começa, avança até ao fim, e copia <code>fim - início</code> caracteres para um bloco novo de <code>fim - início + 1</code> bytes.</p>`],
    ['Juntar e testar', h`<pre>tab = malloc(sizeof(char *) * (count_words(str) + 1));
i = 0;
while (*str)
{
    while (*str &amp;&amp; is_sep(*str))
        str++;
    if (!*str)
        break;
    start = str;
    while (*str &amp;&amp; !is_sep(*str))
        str++;
    tab[i] = malloc(str - start + 1);
    /* copiar de start até str, e pôr '\0' */
    i++;
}
tab[i] = NULL;
return (tab);</pre>
<pre>gcc -Wall -Wextra -Werror ft_split.c main.c
./a.out "  muitos   espaços  "
→  [muitos]
   [espaços]
   NULL</pre>`],
  ],
  rev_wstr: [
    ['A ideia', h`<p>Escrever as palavras pela ordem inversa: <code>"You hate people!"</code> → <code>"people! hate You"</code>.</p>
<p>Começa pelo fim da string e repete:</p>
<ol><li>recua até ao início da palavra (até um espaço ou ao início da string);</li><li>escreve a palavra;</li><li>se ainda houver mais palavras antes, escreve um espaço.</li></ol>`],
    ['Os casos que apanham', h`<ul>
<li>O enunciado garante: sem espaços a mais, palavras separadas por um só espaço.</li>
<li><b>Uma só palavra</b> → igual. Não escrevas espaço nem antes nem depois.</li>
<li><code>argc</code> diferente de 2 → só <code>\n</code>.</li></ul>`],
    ['Passo a passo', h`<pre>end = ft_strlen(s);              /* uma posição depois da última palavra */
while (end &gt; 0)
{
    start = end;
    while (start &gt; 0 &amp;&amp; s[start - 1] != ' ')
        start--;                     /* início da palavra */
    write(1, &amp;s[start], end - start);
    if (start &gt; 0)
        write(1, " ", 1);
    end = start - 1;                 /* salta o espaço */
}</pre>`],
    ['Juntar e testar', h`<pre>gcc -Wall -Wextra -Werror rev_wstr.c
./a.out "You hate people! But I love gatherings. Isn't it ironic?" | cat -e
→  ironic? it Isn't gatherings. love I But people! hate You$
./a.out "abcdefghijklm"     →  abcdefghijklm</pre>`],
  ],
  flood_fill: [
    ['A ideia', h`<p>O "balde de tinta" dos programas de desenho: a partir de <code>begin</code>, pintas com <code>'F'</code> todas as células ligadas (em cima, em baixo, à esquerda, à direita) que tenham o <b>mesmo carácter</b> que a célula de partida.</p>
<p>A forma natural é a recursão: pinta esta célula e chama a função para as 4 vizinhas.</p>
<pre>tab[y][x]     /* atenção: primeiro a linha (y), depois a coluna (x) */</pre>`],
    ['Os casos que apanham', h`<ul>
<li><b>Fora dos limites:</b> antes de ler, verifica <code>0 &lt;= x &lt; size.x</code> e <code>0 &lt;= y &lt; size.y</code>.</li>
<li><b>Guardar o carácter original</b> antes de pintar. Se comparares com a célula depois de pintada, a recursão nunca pára… ou pára cedo demais.</li>
<li><b>Na diagonal não</b>: só 4 vizinhos.</li>
<li>Se o carácter de partida já for <code>'F'</code>, não há nada a fazer (e evitas recursão infinita).</li></ul>`],
    ['Passo a passo', h`<pre>void fill(char **tab, t_point size, int x, int y, char target)
{
    if (x &lt; 0 || y &lt; 0 || x &gt;= size.x || y &gt;= size.y)
        return;
    if (tab[y][x] != target)
        return;
    tab[y][x] = 'F';
    fill(tab, size, x + 1, y, target);
    fill(tab, size, x - 1, y, target);
    fill(tab, size, x, y + 1, target);
    fill(tab, size, x, y - 1, target);
}</pre>`],
    ['Juntar e testar', h`<pre>void flood_fill(char **tab, t_point size, t_point begin)
{
    char target;

    target = tab[begin.y][begin.x];
    if (target == 'F')
        return;
    fill(tab, size, begin.x, begin.y, target);
}</pre>
<p>O <code>main.c</code> recebe <code>x y</code> e depois as linhas da tabela:</p>
<pre>gcc -Wall -Wextra -Werror flood_fill.c main.c
./a.out 0 0 aaaa abba aaaa
→  FFFF
   FbbF
   FFFF</pre>`],
  ],
  fprime: [
    ['A ideia', h`<p>Decompor um número em fatores primos, por ordem crescente, separados por <code>*</code>. Começa a dividir por 2: enquanto dividir, escreve o 2 e divide; depois tenta 3, 4, 5… O 4 nunca divide (já tiraste todos os 2), por isso só saem primos.</p>
<table class="walk"><tr><th>n</th><th>divisor</th><th>escreve</th></tr><tr><td>42</td><td>2</td><td>2</td></tr><tr><td>21</td><td>3</td><td>*3</td></tr><tr><td>7</td><td>7</td><td>*7</td></tr><tr><td>1</td><td colspan="2">fim</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>1</b> → escreve <code>1</code>.</li>
<li><b>Primos grandes</b> (<code>9539</code>, <code>804577</code>): sobem até ao próprio número. Fica rápido se parares quando <code>d * d &gt; n</code>: o que sobrar (&gt; 1) é primo.</li>
<li>O <code>*</code> vai <b>entre</b> fatores, não antes do primeiro nem no fim.</li>
<li><code>argc</code> diferente de 2 → só <code>\n</code>.</li></ul>`],
    ['Juntar e testar', h`<pre>n = atoi(argv[1]);
if (n == 1)
    printf("1");
d = 2;
first = 1;
while (n &gt; 1)
{
    if (n % d == 0)
    {
        printf(first ? "%d" : "*%d", d);
        first = 0;
        n /= d;
    }
    else
        d++;
}
printf("\n");</pre>
<pre>gcc -Wall -Wextra -Werror fprime.c
./a.out 225225 | cat -e     →  3*3*5*5*7*11*13$</pre>`],
  ],
  ft_list_foreach: [
    ['A ideia', h`<p>Percorrer a lista e chamar a função <code>f</code> com o <code>data</code> de cada elemento, por ordem.</p>
<p><code>void (*f)(void *)</code> é um <b>ponteiro para função</b>: <code>f</code> guarda o endereço de uma função que recebe um <code>void *</code>. Chamas como uma função normal: <code>(*f)(cur-&gt;data)</code> ou só <code>f(cur-&gt;data)</code>.</p>`],
    ['Os casos que apanham', h`<ul>
<li>Lista vazia (<code>NULL</code>): não chamas <code>f</code> nenhuma vez.</li>
<li>Passas <code>cur-&gt;data</code>, não o elemento (<code>cur</code>).</li>
<li>Entregas também o <code>ft_list.h</code> com a estrutura do enunciado.</li></ul>`],
    ['Juntar e testar', h`<pre>#include "ft_list.h"

void ft_list_foreach(t_list *begin_list, void (*f)(void *))
{
    while (begin_list)
    {
        (*f)(begin_list-&gt;data);
        begin_list = begin_list-&gt;next;
    }
}</pre>
<p>O <code>main.c</code> passa uma função que escreve <code>[data]</code>:</p>
<pre>gcc -Wall -Wextra -Werror ft_list_foreach.c main.c
./a.out a b c
→  [a]
   [b]
   [c]
   fim</pre>`],
  ],
  ft_list_remove_if: [
    ['A ideia', h`<p>Apagar da lista todos os elementos cujo <code>data</code> é "igual" a <code>data_ref</code>, segundo <code>cmp</code> (que devolve 0 quando são iguais). Apagar um elemento é:</p>
<ol><li>fazer o anterior apontar para o seguinte;</li><li>fazer <code>free</code> do elemento.</li></ol>
<p>O primeiro elemento não tem anterior: quem aponta para ele é <code>*begin_list</code>. Por isso recebes <code>t_list **</code>.</p>`],
    ['Ponteiro para o ponteiro', h`<p>O truque que evita tratar o primeiro à parte: um <code>cur</code> do tipo <code>t_list **</code> que aponta para "o ponteiro que leva ao elemento atual" (primeiro <code>begin_list</code>, depois o <code>next</code> do anterior).</p>
<pre>t_list **cur;
t_list *tmp;

cur = begin_list;
while (*cur)
{
    if ((*cmp)((*cur)-&gt;data, data_ref) == 0)
    {
        tmp = *cur;
        *cur = tmp-&gt;next;      /* salta o elemento */
        free(tmp);
    }
    else
        cur = &amp;(*cur)-&gt;next;
}</pre>`],
    ['Os casos que apanham', h`<ul>
<li><b>Depois de apagar, não avances:</b> o novo <code>*cur</code> pode também ser para apagar (elementos iguais seguidos).</li>
<li><b>Não leias o elemento depois do <code>free</code></b>: guarda o <code>next</code> antes.</li>
<li>Apagar o primeiro, o último, todos, ou nenhum: o ciclo acima trata de todos sem casos especiais.</li>
<li>Não faças <code>free</code> do <code>data</code>, só do elemento.</li></ul>`],
    ['Testar', h`<p>No <code>main.c</code> o 1.º argumento é o <code>data_ref</code> e os outros são a lista:</p>
<pre>gcc -Wall -Wextra -Werror ft_list_remove_if.c main.c
./a.out b a b c     →  [a][c] NULL
./a.out a a a       →  NULL</pre>`],
  ],
  options: [
    ['A ideia', h`<p>Cada letra de <code>a</code> a <code>z</code> é um bit de um <code>int</code>: <code>a</code> é o bit 0, <code>b</code> o bit 1, … <code>z</code> o bit 25. Para cada argumento que começa por <code>-</code>, ligas o bit de cada letra:</p>
<pre>opts |= 1 &lt;&lt; (c - 'a');</pre>
<p>No fim escreves os 32 bits, do 31 ao 0, em 4 grupos de 8 separados por espaço.</p>
<pre>./options -abc -ijk  →  00000000 00000000 00000111 00000111</pre>`],
    ['Os casos que apanham', h`<ul>
<li><b>Sem argumentos</b> → <code>options: abcdefghijklmnopqrstuvwxyz</code>.</li>
<li><b>Um <code>h</code></b> em qualquer opção → a mesma mensagem de uso, e mais nada.</li>
<li><b>Um carácter que não é letra minúscula</b> numa opção → <code>Invalid Option</code>.</li>
<li>Vês as opções pela ordem: o que aparecer primeiro (um <code>h</code> ou um carácter inválido) decide.</li>
<li>Argumentos que não começam por <code>-</code> são ignorados.</li></ul>`],
    ['Passo a passo', h`<pre>i = 1;
while (i &lt; argc)
{
    if (argv[i][0] == '-')
    {
        j = 1;
        while (argv[i][j])
        {
            c = argv[i][j];
            if (c &lt; 'a' || c &gt; 'z')
                return (write(1, "Invalid Option\n", 15), 0);
            if (c == 'h')
                return (write(1, USAGE, 36), 0);
            opts |= 1 &lt;&lt; (c - 'a');
            j++;
        }
    }
    i++;
}</pre>
<p>(com <code>#define USAGE "options: abcdefghijklmnopqrstuvwxyz\n"</code>, que tem 36 caracteres)</p>`],
    ['Juntar e testar', h`<pre>bit = 31;
while (bit &gt;= 0)
{
    write(1, (opts &gt;&gt; bit) &amp; 1 ? "1" : "0", 1);
    if (bit % 8 == 0 &amp;&amp; bit)
        write(1, " ", 1);
    bit--;
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror options.c
./a.out -z      →  00000010 00000000 00000000 00000000
./a.out -%      →  Invalid Option</pre>`],
  ],
  rostring: [
    ['A ideia', h`<p>Rodar a frase uma palavra para a esquerda: a primeira palavra passa para o fim.</p>
<pre>"Que la      lumiere soit"  →  "la lumiere soit Que"</pre>
<ol><li>encontra a primeira palavra (onde começa e onde acaba);</li><li>escreve as outras palavras, separadas por um só espaço;</li><li>se escreveste alguma, um espaço; depois a primeira palavra.</li></ol>`],
    ['Os casos que apanham', h`<ul>
<li>Brancos extra no início, no meio e no fim desaparecem; as palavras ficam separadas por <b>um</b> espaço.</li>
<li><b>Uma só palavra</b> (<code>"abc   "</code>) → <code>abc</code>, sem espaço.</li>
<li><b>Vários argumentos:</b> só o primeiro conta (<code>"first" "2"</code> → <code>first</code>).</li>
<li>Sem argumentos → só <code>\n</code>.</li></ul>`],
    ['Passo a passo', h`<p>Reaproveita o ciclo do epur_str numa função que escreve as palavras a partir de um índice e diz se escreveu alguma:</p>
<pre>int put_words(char *s, int i)
{
    int wrote;

    wrote = 0;
    while (s[i])
    {
        while (s[i] == ' ' || s[i] == '\t')
            i++;
        if (!s[i])
            break;
        if (wrote)
            write(1, " ", 1);
        wrote = 1;
        while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
            write(1, &amp;s[i++], 1);
    }
    return (wrote);
}</pre>`],
    ['Juntar e testar', h`<pre>start = 0;
while (s[start] == ' ' || s[start] == '\t')
    start++;
end = start;
while (s[end] &amp;&amp; s[end] != ' ' &amp;&amp; s[end] != '\t')
    end++;
if (put_words(s, end) &amp;&amp; end &gt; start)
    write(1, " ", 1);
write(1, &amp;s[start], end - start);</pre>
<pre>gcc -Wall -Wextra -Werror rostring.c
./a.out "     AkjhZ zLKIJz , 23y"     →  zLKIJz , 23y AkjhZ</pre>`],
  ],
  sort_int_tab: [
    ['A ideia', h`<p>Ordenar um array de inteiros por ordem crescente, no próprio array. O mais simples de escrever sem erros é o <b>bubble sort</b>: percorres o array e, sempre que dois vizinhos estão trocados, trocas-os. Repetes até uma passagem não trocar nada.</p>
<table class="walk"><tr><th>passagem</th><th>tab</th></tr><tr><td>início</td><td>3 1 2</td></tr><tr><td>1</td><td>1 2 3</td></tr><tr><td>2 (sem trocas)</td><td>1 2 3 ✓</td></tr></table>`],
    ['Os casos que apanham', h`<ul>
<li><b>Repetidos mantêm-se</b> (<code>2 1 2</code> → <code>1 2 2</code>). Troca só com <code>&gt;</code>, nunca com <code>&gt;=</code> (com <code>&gt;=</code> o ciclo não pára).</li>
<li><b>Números negativos</b> e os limites do <code>int</code>.</li>
<li><code>size</code> 0 ou 1: não há nada a fazer. Cuidado com <code>size - 1</code> quando <code>size</code> é <code>unsigned</code> e vale 0: dá um número enorme.</li></ul>`],
    ['Juntar e testar', h`<pre>void sort_int_tab(int *tab, unsigned int size)
{
    unsigned int i;
    int          tmp;
    int          swapped;

    swapped = 1;
    while (swapped)
    {
        swapped = 0;
        i = 1;
        while (i &lt; size)
        {
            if (tab[i - 1] &gt; tab[i])
            {
                tmp = tab[i - 1];
                tab[i - 1] = tab[i];
                tab[i] = tmp;
                swapped = 1;
            }
            i++;
        }
    }
}</pre>
<div class="box tip">Começar em <code>i = 1</code> e comparar <code>tab[i - 1]</code> com <code>tab[i]</code> evita o problema de <code>size - 1</code> com <code>size == 0</code>.</div>
<pre>gcc -Wall -Wextra -Werror sort_int_tab.c main.c
./a.out 5 -1 3 -1     →  -1 -1 3 5 |</pre>`],
  ],
  sort_list: [
    ['A ideia', h`<p>Ordenar uma lista ligada usando <code>cmp(a, b)</code>, que devolve diferente de 0 se <code>a</code> e <code>b</code> estão pela ordem certa. O mais simples: um bubble sort que troca os <b>valores</b> (<code>data</code>), não os elementos. Assim não mexes em nenhum <code>next</code>.</p>
<p>Percorres a lista; se <code>cmp(cur-&gt;data, cur-&gt;next-&gt;data)</code> dá 0, estão trocados: trocas os <code>data</code> e voltas ao início.</p>`],
    ['Os casos que apanham', h`<ul>
<li>O <code>list.h</code> é dado e aqui o <code>data</code> é um <code>int</code>. Inclui-o com <code>#include "list.h"</code> mas não o entregas.</li>
<li><b>A ordem vem do <code>cmp</code></b>: o mesmo código ordena crescente ou decrescente, conforme a função que recebe.</li>
<li>Repetidos mantêm-se: com <code>a &lt;= b</code>, dois iguais já estão "pela ordem certa".</li>
<li>Devolves o início da lista (o mesmo <code>lst</code>, porque não mudaste os elementos de sítio).</li></ul>`],
    ['Juntar e testar', h`<pre>#include "list.h"

t_list *sort_list(t_list *lst, int (*cmp)(int, int))
{
    t_list *cur;
    int    tmp;

    cur = lst;
    while (cur &amp;&amp; cur-&gt;next)
    {
        if (!(*cmp)(cur-&gt;data, cur-&gt;next-&gt;data))
        {
            tmp = cur-&gt;data;
            cur-&gt;data = cur-&gt;next-&gt;data;
            cur-&gt;next-&gt;data = tmp;
            cur = lst;            /* recomeça do início */
        }
        else
            cur = cur-&gt;next;
    }
    return (lst);
}</pre>
<p>No <code>main.c</code>, o 1.º argumento é <code>asc</code> ou <code>desc</code>:</p>
<pre>gcc -Wall -Wextra -Werror sort_list.c main.c
./a.out asc 3 1 2      →  1 -&gt; 2 -&gt; 3 -&gt; NULL
./a.out desc 1 5 3     →  5 -&gt; 3 -&gt; 1 -&gt; NULL</pre>`],
  ],
};
