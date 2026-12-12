// Optional trail lessons: they only explain something the other lessons go over quickly.
// No challenge: the person reads and marks them as read. They don't count for the progress.
import { h } from './helpers.js';

export const EXTRAS = {
  o_header: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: '#include e protótipos', en: '#include and prototypes' },
    body: {
      pt: h`<p><code>#include &lt;unistd.h&gt;</code> traz a <b>declaração</b> do <code>write</code>: o nome, o que recebe e o que devolve. Sem ela, o compilador não sabe que a função existe e, com <code>-Werror</code>, não compila.</p>
<p>Um protótipo é essa declaração escrita por ti, terminada em <code>;</code>:</p>
<pre>void	ft_putchar(char c);   /* protótipo: a função existe algures */</pre>
<p>Nos exercícios de função, o <code>main.c</code> do teste tem o protótipo da tua função; o teu ficheiro tem a função completa. O compilador junta os dois.</p>
<ul><li><code>&lt;unistd.h&gt;</code>: <code>write</code>.</li><li><code>&lt;stdlib.h&gt;</code>: <code>malloc</code>, <code>free</code>, <code>NULL</code>.</li></ul>`,
      en: h`<p><code>#include &lt;unistd.h&gt;</code> brings in the <b>declaration</b> of <code>write</code>: its name, what it takes and what it returns. Without it, the compiler doesn't know the function exists and, with <code>-Werror</code>, it won't compile.</p>
<p>A prototype is that declaration written by you, ending with <code>;</code>:</p>
<pre>void	ft_putchar(char c);   /* prototype: the function exists somewhere */</pre>
<p>In function exercises, the test's <code>main.c</code> has your function's prototype; your file has the whole function. The compiler joins the two.</p>
<ul><li><code>&lt;unistd.h&gt;</code>: <code>write</code>.</li><li><code>&lt;stdlib.h&gt;</code>: <code>malloc</code>, <code>free</code>, <code>NULL</code>.</li></ul>`,
    },
  },

  o_while: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: 'while, i++ e a Norm', en: 'while, i++ and the Norm' },
    body: {
      pt: h`<p>A Norm da 42 não deixa usar <code>for</code>, por isso tudo se faz com <code>while</code>: inicializar antes, testar no <code>while</code> e avançar no fim do corpo.</p>
<pre>i = 0;            /* 1. começa */
while (i &lt; 10)    /* 2. testa */
{
	...
	i++;          /* 3. avança */
}</pre>
<p>Esquecer o <code>i++</code> dá um ciclo infinito (no site aparece como «demorou demasiado»).</p>
<p><code>s[i++]</code> usa o valor de <code>i</code> e <b>só depois</b> soma 1; <code>s[++i]</code> soma primeiro. Na dúvida, escreve o <code>i++</code> numa linha sua.</p>`,
      en: h`<p>The 42 Norm doesn't allow <code>for</code>, so everything is done with <code>while</code>: initialise before, test in the <code>while</code> and move forward at the end of the body.</p>
<pre>i = 0;            /* 1. start */
while (i &lt; 10)    /* 2. test */
{
	...
	i++;          /* 3. move on */
}</pre>
<p>Forgetting the <code>i++</code> gives an infinite loop (on this site it shows up as "took too long").</p>
<p><code>s[i++]</code> uses the value of <code>i</code> and <b>only then</b> adds 1; <code>s[++i]</code> adds first. When in doubt, put the <code>i++</code> on a line of its own.</p>`,
    },
  },

  o_recursion: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Como funciona a recursão', en: 'How recursion works' },
    body: {
      pt: h`<p>Uma função recursiva chama-se a si própria com um problema mais pequeno, até chegar a um caso que resolve sem se chamar. Cada chamada fica à espera que a de dentro acabe.</p>
<p>O <code>put_nbr(427)</code> passo a passo:</p>
<pre>put_nbr(427)
  427 &gt;= 10 → put_nbr(42)
    42 &gt;= 10 → put_nbr(4)
      4 &lt; 10 → escreve '4'
    volta: escreve '2'      (42 % 10)
  volta: escreve '7'        (427 % 10)</pre>
<p>Os algarismos saem pela ordem certa porque cada chamada escreve o seu <b>depois</b> de a de dentro acabar. Sem o caso de paragem (<code>n &gt;= 10</code>), a função chamava-se para sempre e o programa crashava.</p>`,
      en: h`<p>A recursive function calls itself with a smaller problem, until it reaches a case it solves without calling itself. Each call waits for the inner one to finish.</p>
<p><code>put_nbr(427)</code> step by step:</p>
<pre>put_nbr(427)
  427 &gt;= 10 → put_nbr(42)
    42 &gt;= 10 → put_nbr(4)
      4 &lt; 10 → writes '4'
    back: writes '2'        (42 % 10)
  back: writes '7'          (427 % 10)</pre>
<p>The digits come out in the right order because each call writes its own <b>after</b> the inner one finishes. Without the stopping case (<code>n &gt;= 10</code>), the function would call itself forever and the program would crash.</p>`,
    },
  },

  o_norm: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: 'O essencial da Norm', en: 'The essentials of the Norm' },
    body: {
      pt: h`<p>No Exam Rank 02 a Norm não é verificada, mas escrever assim evita erros e é o que vais ver nas soluções:</p>
<ul>
<li>declarações no início da função, uma por linha, e só depois o código;</li>
<li>nada de <code>for</code>, <code>do … while</code>, <code>switch</code> ou atribuições na declaração (<code>int i = 0;</code>);</li>
<li>indentação com tabs, chavetas na sua própria linha;</li>
<li>no máximo 25 linhas por função e 4 parâmetros;</li>
<li><code>return (x);</code> com parênteses.</li>
</ul>
<p>O que conta no exame é a saída ser exatamente igual, incluindo o <code>\n</code> e os espaços.</p>`,
      en: h`<p>At Exam Rank 02 the Norm isn't checked, but writing like this avoids mistakes and it's what you'll see in the solutions:</p>
<ul>
<li>declarations at the start of the function, one per line, and only then the code;</li>
<li>no <code>for</code>, <code>do … while</code>, <code>switch</code> or assignment in the declaration (<code>int i = 0;</code>);</li>
<li>indentation with tabs, braces on their own line;</li>
<li>at most 25 lines per function and 4 parameters;</li>
<li><code>return (x);</code> with parentheses.</li>
</ul>
<p>What counts at the exam is the output being exactly the same, including the <code>\n</code> and the spaces.</p>`,
    },
  },

  o_chars: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: "'a', \"a\", '0' e '\\0'", en: "'a', \"a\", '0' and '\\0'" },
    body: {
      pt: h`<p>Quatro coisas que parecem iguais e não são:</p>
<ul>
<li><code>'a'</code>: um carácter, o número 97;</li>
<li><code>"a"</code>: uma string, dois bytes na memória: <code>'a'</code> e <code>'\0'</code>;</li>
<li><code>'0'</code>: o carácter zero, o número 48 (o que aparece no ecrã);</li>
<li><code>'\0'</code>: o número 0, o fim de uma string (não aparece no ecrã).</li>
</ul>
<p>Por isso <code>c == "a"</code> está errado (compara um carácter com um endereço) e <code>'7' - '0'</code> dá 7.</p>
<p><code>write(1, "a", 1)</code> funciona porque passa o endereço do primeiro byte da string; <code>write(1, 'a', 1)</code> não compila.</p>`,
      en: h`<p>Four things that look the same and aren't:</p>
<ul>
<li><code>'a'</code>: a character, the number 97;</li>
<li><code>"a"</code>: a string, two bytes in memory: <code>'a'</code> and <code>'\0'</code>;</li>
<li><code>'0'</code>: the zero character, the number 48 (what shows on screen);</li>
<li><code>'\0'</code>: the number 0, the end of a string (doesn't show on screen).</li>
</ul>
<p>That's why <code>c == "a"</code> is wrong (it compares a character with an address) and <code>'7' - '0'</code> is 7.</p>
<p><code>write(1, "a", 1)</code> works because it passes the address of the string's first byte; <code>write(1, 'a', 1)</code> doesn't compile.</p>`,
    },
  },

  o_unsigned: {
    optional: true,
    rate: [2, 'math'],
    title: { pt: 'char com e sem sinal', en: 'Signed and unsigned char' },
    body: {
      pt: h`<p>Um <code>char</code> tem 8 bits: 256 valores. Num <code>char</code> normal (com sinal) vão de -128 a 127; num <code>unsigned char</code>, de 0 a 255.</p>
<p>As letras simples (ASCII) estão todas entre 0 e 127, mas um <code>é</code> em UTF-8 são dois bytes acima de 127, que num <code>char</code> com sinal ficam <b>negativos</b>. Como índice de um array, <code>seen[-61]</code> escreve fora do array.</p>
<pre>seen[(unsigned char)c] = 1;   /* sempre entre 0 e 255 */</pre>
<p>O mesmo no <code>ft_strcmp</code>: a diferença calcula-se com <code>unsigned char</code>, como faz o da biblioteca.</p>`,
      en: h`<p>A <code>char</code> has 8 bits: 256 values. In a plain (signed) <code>char</code> they go from -128 to 127; in an <code>unsigned char</code>, from 0 to 255.</p>
<p>Plain letters (ASCII) are all between 0 and 127, but an <code>é</code> in UTF-8 is two bytes above 127, which become <b>negative</b> in a signed <code>char</code>. As an array index, <code>seen[-61]</code> writes outside the array.</p>
<pre>seen[(unsigned char)c] = 1;   /* always between 0 and 255 */</pre>
<p>The same goes for <code>ft_strcmp</code>: the difference is computed with <code>unsigned char</code>, as the library's does.</p>`,
    },
  },

  o_memory: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Variáveis locais e malloc', en: 'Local variables and malloc' },
    body: {
      pt: h`<p>As variáveis de uma função (incluindo arrays como <code>char buf[100]</code>) desaparecem quando a função acaba. Devolver o seu endereço é um erro: o programa pode até funcionar às vezes, mas está a ler memória que já não é sua.</p>
<pre>char	*wrong(void)
{
	char	buf[10];

	return (buf);        /* buf deixa de existir aqui */
}</pre>
<p>A memória do <code>malloc</code> fica até alguém fazer <code>free</code>. Por isso funções como <code>ft_strdup</code>, <code>ft_range</code> e <code>ft_split</code> usam <code>malloc</code>, e quem as chama faz <code>free</code> no fim.</p>
<ul><li><code>free</code> duas vezes do mesmo ponteiro: erro.</li><li>Esquecer o <code>free</code>: um leak (no exame não chumba, mas é um mau hábito).</li></ul>`,
      en: h`<p>A function's variables (including arrays like <code>char buf[100]</code>) disappear when the function ends. Returning their address is a mistake: the program may even work sometimes, but it's reading memory that isn't its own any more.</p>
<pre>char	*wrong(void)
{
	char	buf[10];

	return (buf);        /* buf stops existing here */
}</pre>
<p>Memory from <code>malloc</code> stays until someone calls <code>free</code>. That's why functions like <code>ft_strdup</code>, <code>ft_range</code> and <code>ft_split</code> use <code>malloc</code>, and whoever calls them does the <code>free</code> at the end.</p>
<ul><li><code>free</code> twice on the same pointer: an error.</li><li>Forgetting the <code>free</code>: a leak (it doesn't fail you at the exam, but it's a bad habit).</li></ul>`,
    },
  },

  o_bits: {
    optional: true,
    rate: [2, 'math'],
    title: { pt: 'Binário e operadores de bits', en: 'Binary and bit operators' },
    body: {
      pt: h`<p>Em binário cada posição vale o dobro da anterior: <code>1101</code> = 8 + 4 + 0 + 1 = 13.</p>
<pre>a = 1100 (12)   b = 1010 (10)
a &amp; b  = 1000   e: 1 onde os dois têm 1
a | b  = 1110   ou: 1 onde algum tem 1
a ^ b  = 0110   ou exclusivo: 1 onde são diferentes
~a     = …0011  troca todos os bits
a &lt;&lt; 1 = 11000  desloca para a esquerda (× 2)
a &gt;&gt; 2 = 0011   desloca para a direita (÷ 4)</pre>
<p>Um <code>unsigned char</code> tem 8 bits, numerados de 0 (o da direita) a 7. <code>(n &gt;&gt; 4) | (n &lt;&lt; 4)</code> troca as duas metades: é o <code>swap_bits</code>.</p>`,
      en: h`<p>In binary each position is worth double the previous one: <code>1101</code> = 8 + 4 + 0 + 1 = 13.</p>
<pre>a = 1100 (12)   b = 1010 (10)
a &amp; b  = 1000   and: 1 where both have 1
a | b  = 1110   or: 1 where either has 1
a ^ b  = 0110   exclusive or: 1 where they differ
~a     = …0011  flips every bit
a &lt;&lt; 1 = 11000  shift left (× 2)
a &gt;&gt; 2 = 0011   shift right (÷ 4)</pre>
<p>An <code>unsigned char</code> has 8 bits, numbered from 0 (the rightmost) to 7. <code>(n &gt;&gt; 4) | (n &lt;&lt; 4)</code> swaps the two halves: that's <code>swap_bits</code>.</p>`,
    },
  },

  o_struct: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'struct, typedef e ->', en: 'struct, typedef and ->' },
    body: {
      pt: h`<p>Uma <code>struct</code> junta várias variáveis numa só. O <code>typedef</code> dá-lhe um nome curto:</p>
<pre>typedef struct s_list
{
	void			*data;
	struct s_list	*next;
}	t_list;</pre>
<p>Com uma variável usas <code>.</code>, com um ponteiro usas <code>-&gt;</code>:</p>
<pre>t_list	node;
t_list	*p = &amp;node;

node.next = NULL;
p-&gt;next = NULL;      /* o mesmo que (*p).next */</pre>
<p>No exame, o <code>ft_list.h</code> já tem a <code>struct</code>; só fazes <code>#include "ft_list.h"</code>.</p>`,
      en: h`<p>A <code>struct</code> joins several variables into one. <code>typedef</code> gives it a short name:</p>
<pre>typedef struct s_list
{
	void			*data;
	struct s_list	*next;
}	t_list;</pre>
<p>With a variable you use <code>.</code>, with a pointer you use <code>-&gt;</code>:</p>
<pre>t_list	node;
t_list	*p = &amp;node;

node.next = NULL;
p-&gt;next = NULL;      /* the same as (*p).next */</pre>
<p>At the exam, <code>ft_list.h</code> already has the <code>struct</code>; you just write <code>#include "ft_list.h"</code>.</p>`,
    },
  },

  o_intmin: {
    optional: true,
    rate: [2, 'math'],
    title: { pt: 'Os limites do int', en: 'The limits of int' },
    body: {
      pt: h`<p>Um <code>int</code> vai de <code>-2147483648</code> a <code>2147483647</code>. Há mais um negativo do que positivos, por isso <code>-(-2147483648)</code> não cabe num <code>int</code>.</p>
<p>Nos exercícios que escrevem números (<code>ft_itoa</code>, <code>put_nbr</code>), o caso que mais falha é precisamente esse. A solução mais simples: passar o número para <code>long</code> antes de mudar o sinal.</p>
<pre>long	x;

x = n;          /* cabe sempre */
if (x &lt; 0)
	x = -x;     /* agora também cabe */</pre>
<p>Somar ou multiplicar para lá do limite «dá a volta» para números estranhos, sem aviso.</p>`,
      en: h`<p>An <code>int</code> goes from <code>-2147483648</code> to <code>2147483647</code>. There's one more negative than positives, so <code>-(-2147483648)</code> doesn't fit in an <code>int</code>.</p>
<p>In exercises that write numbers (<code>ft_itoa</code>, <code>put_nbr</code>), that's exactly the case that fails most. The simplest fix: move the number to a <code>long</code> before changing its sign.</p>
<pre>long	x;

x = n;          /* always fits */
if (x &lt; 0)
	x = -x;     /* now it fits too */</pre>
<p>Adding or multiplying past the limit "wraps around" to strange numbers, with no warning.</p>`,
    },
  },
};
