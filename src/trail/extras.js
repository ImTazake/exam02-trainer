// Optional trail lessons to read: exam-level advice that goes past what the lessons need.
// No challenge: the person reads and marks them as read. They don't count for the progress.
import { h } from './helpers.js';

export const EXTRAS = {
  o_header: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Ler o enunciado como um contrato', en: 'Reading the subject like a contract' },
    body: {
      pt: h`<p>Metade dos chumbos no exame não são de lógica: são de não fazer <b>exatamente</b> o que o enunciado diz. Antes de escrever uma linha, tira estas cinco coisas:</p>
<ol>
<li><b>Programa ou função?</b> Numa função não entregas <code>main</code>; um <code>main</code> esquecido no ficheiro dá «multiple definition of main».</li>
<li><b>Nome do ficheiro e protótipo</b>, letra a letra: <code>char *</code> ou <code>const char *</code>, <code>int</code> ou <code>unsigned int</code>, o que devolve.</li>
<li><b>Funções permitidas.</b> Se só tens <code>write</code>, precisas do teu <code>atoi</code> e do teu <code>put_nbr</code> (<code>print_hex</code>, <code>tab_mult</code>, <code>add_prime_sum</code>). Se tens <code>printf</code> e <code>atoi</code> (<code>do_op</code>, <code>pgcd</code>, <code>fprime</code>), usa-os: é menos código para errar.</li>
<li><b>O que sai com argumentos errados.</b> Quase sempre só <code>\n</code>, mas não sempre: o <code>add_prime_sum</code> mostra <code>0\n</code>, o <code>paramsum</code> sem argumentos mostra <code>0</code>, o <code>fprime 1</code> mostra <code>1</code>.</li>
<li><b>O que separa as palavras.</b> Espaços <i>e</i> tabs na maioria; no <code>ft_split</code> também <code>\n</code>.</li>
</ol>
<p>Os exemplos com <code>| cat -e</code> valem ouro: o <code>$</code> mostra onde acaba a linha, por isso dizem-te se há espaço no fim e quantos <code>\n</code> saem. Lê-os como testes.</p>`,
      en: h`<p>Half the failures at the exam aren't about logic: they come from not doing <b>exactly</b> what the subject says. Before writing a line, get these five things out of it:</p>
<ol>
<li><b>Program or function?</b> For a function you don't hand in a <code>main</code>; a <code>main</code> left in the file gives "multiple definition of main".</li>
<li><b>File name and prototype</b>, letter by letter: <code>char *</code> or <code>const char *</code>, <code>int</code> or <code>unsigned int</code>, what it returns.</li>
<li><b>Allowed functions.</b> If you only have <code>write</code>, you need your own <code>atoi</code> and <code>put_nbr</code> (<code>print_hex</code>, <code>tab_mult</code>, <code>add_prime_sum</code>). If you have <code>printf</code> and <code>atoi</code> (<code>do_op</code>, <code>pgcd</code>, <code>fprime</code>), use them: less code to get wrong.</li>
<li><b>What comes out with the wrong arguments.</b> Almost always just <code>\n</code>, but not always: <code>add_prime_sum</code> prints <code>0\n</code>, <code>paramsum</code> with no arguments prints <code>0</code>, <code>fprime 1</code> prints <code>1</code>.</li>
<li><b>What separates words.</b> Spaces <i>and</i> tabs in most; in <code>ft_split</code> also <code>\n</code>.</li>
</ol>
<p>The examples with <code>| cat -e</code> are gold: the <code>$</code> shows where the line ends, so they tell you whether there's a trailing space and how many <code>\n</code> come out. Read them as tests.</p>`,
    },
  },

  o_while: {
    optional: true,
    rate: [3, 'logic'],
    title: { pt: 'Ciclos certos à primeira: o que é verdade em cada volta', en: 'Loops right the first time: what holds on each turn' },
    body: {
      pt: h`<p>A maioria dos bugs em strings são ciclos que param uma posição antes ou depois. Em vez de ajustar à sorte, decide <b>o que <code>i</code> significa</b> e o que é verdade quando o ciclo acaba.</p>
<pre>while (s[i] == ' ' || s[i] == '\t')
	i++;
/* aqui: s[i] é o primeiro carácter que NÃO é espaço,
   ou o '\0' se a string acabou */</pre>
<p><b>A ordem das condições importa.</b> <code>s[i] &amp;&amp; s[i] != ' '</code> testa o fim primeiro; o <code>&amp;&amp;</code> pára logo no primeiro falso, por isso a segunda parte nunca lê para lá do <code>'\0'</code>.</p>
<p><b>O bug clássico dos ciclos encaixados:</b> depois de um ciclo interior, o <code>i</code> pode já estar no <code>'\0'</code>. Um <code>i++</code> «para saltar o separador» passa-o, e o ciclo de fora continua pela memória fora.</p>
<pre>while (s[i])
{
	while (s[i] &amp;&amp; s[i] != ' ')   /* palavra */
		i++;
	i++;                          /* ✗ se s[i] já era '\0', passou-o */
}</pre>
<p>Corrige-se com <code>if (s[i]) i++;</code> ou, melhor, com um ciclo que salta separadores (<code>while (s[i] == ' ') i++;</code>), que nunca passa o fim.</p>
<p><b>Verifica com três casos à mão</b> antes de compilar: a string vazia, um só carácter, e o caso normal. Se o ciclo está certo nesses três, quase sempre está certo.</p>`,
      en: h`<p>Most string bugs are loops that stop one position too early or too late. Instead of adjusting by luck, decide <b>what <code>i</code> means</b> and what is true when the loop ends.</p>
<pre>while (s[i] == ' ' || s[i] == '\t')
	i++;
/* here: s[i] is the first character that is NOT a space,
   or the '\0' if the string ended */</pre>
<p><b>The order of the conditions matters.</b> <code>s[i] &amp;&amp; s[i] != ' '</code> checks the end first; <code>&amp;&amp;</code> stops at the first false, so the second part never reads past the <code>'\0'</code>.</p>
<p><b>The classic nested-loop bug:</b> after an inner loop, <code>i</code> may already be on the <code>'\0'</code>. An <code>i++</code> "to skip the separator" goes past it, and the outer loop carries on through memory.</p>
<pre>while (s[i])
{
	while (s[i] &amp;&amp; s[i] != ' ')   /* word */
		i++;
	i++;                          /* ✗ if s[i] was already '\0', it went past it */
}</pre>
<p>Fix it with <code>if (s[i]) i++;</code> or, better, with a loop that skips separators (<code>while (s[i] == ' ') i++;</code>), which never goes past the end.</p>
<p><b>Check three cases by hand</b> before compiling: the empty string, a single character, and the normal case. If the loop is right on those three, it almost always is.</p>`,
    },
  },

  o_recursion: {
    optional: true,
    rate: [3, 'logic'],
    title: { pt: 'Desenhar uma função recursiva', en: 'Designing a recursive function' },
    body: {
      pt: h`<p>Não tentes seguir todas as chamadas de cabeça. Responde a três perguntas e <b>confia</b> que a chamada recursiva faz o seu trabalho:</p>
<ol>
<li><b>Qual é o caso tão pequeno que resolvo sem me chamar?</b> (<code>n &lt; 10</code>, casa fora da grelha, lista vazia)</li>
<li><b>Como fica o problema mais pequeno?</b> (<code>n / 10</code>, a casa vizinha, <code>lst-&gt;next</code>)</li>
<li><b>O que faço antes ou depois da chamada?</b> Antes: sai pela ordem da descida. Depois: sai pela ordem da subida.</li>
</ol>
<pre>void	put_nbr(long n)
{
	if (n &gt;= 10)
		put_nbr(n / 10);        /* os algarismos da esquerda */
	write(1, &amp;"0123456789"[n % 10], 1);   /* depois o meu */
}</pre>
<p>No <code>flood_fill</code> a ordem dentro da função é tudo: <b>1.</b> sair se está fora da grelha; <b>2.</b> sair se a casa não é do carácter certo; <b>3.</b> marcar a casa <b>antes</b> de chamar as vizinhas. Marcar depois faz as vizinhas voltarem a esta casa sem fim.</p>
<p>Cada chamada ocupa memória até acabar. Para os tamanhos do exame não é problema, mas uma recursão sem caso de paragem rebenta a pilha em milissegundos (segfault).</p>`,
      en: h`<p>Don't try to follow every call in your head. Answer three questions and <b>trust</b> the recursive call to do its job:</p>
<ol>
<li><b>What case is so small I solve it without calling myself?</b> (<code>n &lt; 10</code>, cell outside the grid, empty list)</li>
<li><b>What does the smaller problem look like?</b> (<code>n / 10</code>, the neighbouring cell, <code>lst-&gt;next</code>)</li>
<li><b>What do I do before or after the call?</b> Before: it comes out in the order going down. After: in the order coming back up.</li>
</ol>
<pre>void	put_nbr(long n)
{
	if (n &gt;= 10)
		put_nbr(n / 10);        /* the digits on the left */
	write(1, &amp;"0123456789"[n % 10], 1);   /* then mine */
}</pre>
<p>In <code>flood_fill</code> the order inside the function is everything: <b>1.</b> leave if outside the grid; <b>2.</b> leave if the cell isn't the right character; <b>3.</b> mark the cell <b>before</b> calling the neighbours. Marking afterwards sends the neighbours back to this cell forever.</p>
<p>Each call takes memory until it finishes. For the exam's sizes that's fine, but a recursion with no stopping case blows the stack in milliseconds (segfault).</p>`,
    },
  },

  o_norm: {
    optional: true,
    rate: [3, 'logic'],
    title: { pt: 'Funciona no teu PC e falha no grademe', en: 'Works on your machine, fails in grademe' },
    body: {
      pt: h`<p>Em C há erros que <b>não</b> dão erro: o comportamento é indefinido e o resultado depende do que estava na memória. Passas os teus testes por sorte e o <code>grademe</code>, com outras entradas, apanha-te. Os do exame:</p>
<ul>
<li><b>Variável sem valor inicial</b>: <code>int i; while (s[i])</code>. Às vezes vale 0, às vezes não.</li>
<li><b>malloc sem espaço para o <code>'\0'</code></b> ou sem o escrever: a memória nova muitas vezes vem a zeros, por isso parece certo, até não vir.</li>
<li><b>Ler para lá do fim</b>: <code>s[i + 1]</code> no último carácter, <code>s[i - 1]</code> com <code>i == 0</code>.</li>
<li><b>Devolver o endereço de um array local</b> (<code>char buf[12]</code> no <code>ft_itoa</code>).</li>
<li><b>Overflow de <code>int</code></b>: <code>-INT_MIN</code>, <code>a * b</code> no <code>lcm</code>.</li>
<li><b>Escrever numa string literal</b>: <code>char *s = "abc"; s[0] = 'A';</code></li>
</ul>
<p><b>Como os apanhar a treinar</b>, no teu computador: compila com os sanitizers. Rebentam logo na linha do erro em vez de dar um resultado errado mais à frente.</p>
<pre>$ cc -Wall -Wextra -Werror -g -fsanitize=address,undefined ft_itoa.c main.c
$ ./a.out</pre>
<p>Com <code>valgrind ./a.out</code> vês também leituras de memória não inicializada e leaks. No exame não os uses à pressa, mas a treinar mostram-te bugs que nunca verias.</p>`,
      en: h`<p>In C some mistakes give <b>no</b> error: the behaviour is undefined and the result depends on what was in memory. You pass your own tests by luck and <code>grademe</code>, with other inputs, catches you. The exam's ones:</p>
<ul>
<li><b>Variable with no starting value</b>: <code>int i; while (s[i])</code>. Sometimes it's 0, sometimes not.</li>
<li><b>malloc with no room for the <code>'\0'</code></b> or without writing it: fresh memory is often zeroed, so it looks right, until it isn't.</li>
<li><b>Reading past the end</b>: <code>s[i + 1]</code> on the last character, <code>s[i - 1]</code> with <code>i == 0</code>.</li>
<li><b>Returning the address of a local array</b> (<code>char buf[12]</code> in <code>ft_itoa</code>).</li>
<li><b><code>int</code> overflow</b>: <code>-INT_MIN</code>, <code>a * b</code> in <code>lcm</code>.</li>
<li><b>Writing into a string literal</b>: <code>char *s = "abc"; s[0] = 'A';</code></li>
</ul>
<p><b>How to catch them while practising</b>, on your computer: compile with the sanitizers. They blow up right on the faulty line instead of giving a wrong result further on.</p>
<pre>$ cc -Wall -Wextra -Werror -g -fsanitize=address,undefined ft_itoa.c main.c
$ ./a.out</pre>
<p>With <code>valgrind ./a.out</code> you also see reads of uninitialised memory and leaks. Don't rush to them at the exam, but while practising they show you bugs you'd never see.</p>`,
    },
  },

  o_chars: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Ver os bytes que o programa escreve mesmo', en: 'Seeing the bytes your program really writes' },
    body: {
      pt: h`<p>O <code>grademe</code> compara byte a byte. Um espaço no fim, um <code>'\0'</code> escrito por engano ou um <code>\n</code> a mais não se veem no terminal, mas chumbam. Torna-os visíveis:</p>
<pre>$ ./a.out "  a  b  " | cat -e
a b $          ← espaço antes do $: sobra um espaço no fim
$ ./a.out "abc" | cat -e
^@cba$         ← ^@ é um '\0' escrito
$ ./a.out "a	b" | cat -e
a^Ib$          ← ^I é um tab</pre>
<ul>
<li><code>cat -e</code>: <code>$</code> no fim de cada linha, <code>^I</code> tab, <code>^@</code> o byte 0, <code>M-</code> bytes acima de 127.</li>
<li><code>od -c</code> (ou <code>hexdump -C</code>) mostra cada byte, um a um: útil quando não percebes o que está a sair.</li>
<li>Para comparar com o esperado sem olhar: <code>diff &lt;(./a.out "x y") &lt;(echo "y x")</code>. Sem saída, está igual.</li>
</ul>
<p>Para passar um tab como argumento no bash: <code>./a.out $'a\tb'</code>.</p>`,
      en: h`<p><code>grademe</code> compares byte by byte. A trailing space, a <code>'\0'</code> written by mistake or one <code>\n</code> too many can't be seen in the terminal, but they fail. Make them visible:</p>
<pre>$ ./a.out "  a  b  " | cat -e
a b $          ← space before the $: one space left at the end
$ ./a.out "abc" | cat -e
^@cba$         ← ^@ is a '\0' being written
$ ./a.out "a	b" | cat -e
a^Ib$          ← ^I is a tab</pre>
<ul>
<li><code>cat -e</code>: <code>$</code> at the end of each line, <code>^I</code> tab, <code>^@</code> the 0 byte, <code>M-</code> bytes above 127.</li>
<li><code>od -c</code> (or <code>hexdump -C</code>) shows every byte, one by one: handy when you can't tell what's coming out.</li>
<li>To compare with the expected output without looking: <code>diff &lt;(./a.out "x y") &lt;(echo "y x")</code>. No output means they're the same.</li>
</ul>
<p>To pass a tab as an argument in bash: <code>./a.out $'a\tb'</code>.</p>`,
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
    rate: [3, 'math'],
    title: { pt: 'Os truques de bits que resolvem os exercícios', en: 'The bit tricks that solve the exercises' },
    body: {
      pt: h`<p>Os exercícios de bits resolvem-se com meia dúzia de expressões. Sabe-as de cor:</p>
<pre>(n &gt;&gt; i) &amp; 1          /* o bit i (0 é o da direita) */
n | (1 &lt;&lt; i)          /* liga o bit i            */
n &amp; ~(1 &lt;&lt; i)         /* desliga o bit i         */
n &amp; (n - 1)           /* n sem o bit 1 mais à direita */
(n &gt;&gt; 4) | (n &lt;&lt; 4)   /* troca as metades de um byte */</pre>
<ul>
<li><b><code>is_power_of_2</code></b>: uma potência de 2 tem um só bit a 1, e <code>n &amp; (n - 1)</code> apaga-o: <code>return (n != 0 &amp;&amp; (n &amp; (n - 1)) == 0);</code>. Não te esqueças do 0.</li>
<li><b><code>print_bits</code></b>: do bit 7 até ao 0, para sair o mais significativo primeiro: <code>write(1, &amp;"01"[(octet &gt;&gt; i) &amp; 1], 1)</code>.</li>
<li><b><code>reverse_bits</code></b>: constrói o resultado tirando bits pela direita de um e metendo-os pela direita do outro, <b>8 vezes</b> (não «até dar 0», senão perdes os zeros):
<code>r = (r &lt;&lt; 1) | (octet &amp; 1); octet &gt;&gt;= 1;</code></li>
<li><b><code>options</code></b>: a letra <code>c</code> é o bit <code>c - 'a'</code>; guarda num <code>unsigned int</code> e escreve os 32 bits de 31 até 0.</li>
</ul>
<p>Trabalha com <code>unsigned char</code>/<code>unsigned int</code>: com sinal, <code>&gt;&gt;</code> num número negativo pode encher com 1 à esquerda.</p>`,
      en: h`<p>The bit exercises are solved with half a dozen expressions. Know them by heart:</p>
<pre>(n &gt;&gt; i) &amp; 1          /* bit i (0 is the rightmost) */
n | (1 &lt;&lt; i)          /* set bit i               */
n &amp; ~(1 &lt;&lt; i)         /* clear bit i             */
n &amp; (n - 1)           /* n without its rightmost 1 bit */
(n &gt;&gt; 4) | (n &lt;&lt; 4)   /* swap the halves of a byte */</pre>
<ul>
<li><b><code>is_power_of_2</code></b>: a power of 2 has a single 1 bit, and <code>n &amp; (n - 1)</code> clears it: <code>return (n != 0 &amp;&amp; (n &amp; (n - 1)) == 0);</code>. Don't forget 0.</li>
<li><b><code>print_bits</code></b>: from bit 7 down to 0, so the most significant comes out first: <code>write(1, &amp;"01"[(octet &gt;&gt; i) &amp; 1], 1)</code>.</li>
<li><b><code>reverse_bits</code></b>: build the result taking bits off the right of one and pushing them onto the right of the other, <b>8 times</b> (not "until it's 0", or you lose the zeros):
<code>r = (r &lt;&lt; 1) | (octet &amp; 1); octet &gt;&gt;= 1;</code></li>
<li><b><code>options</code></b>: letter <code>c</code> is bit <code>c - 'a'</code>; keep it in an <code>unsigned int</code> and write the 32 bits from 31 down to 0.</li>
</ul>
<p>Work with <code>unsigned char</code>/<code>unsigned int</code>: when signed, <code>&gt;&gt;</code> on a negative number may fill with 1s on the left.</p>`,
    },
  },

  o_struct: {
    optional: true,
    rate: [3, 'logic'],
    title: { pt: 'Listas: os três padrões do exame', en: "Lists: the exam's three patterns" },
    body: {
      pt: h`<p>Todos os exercícios de listas do exame são um destes três padrões.</p>
<p><b>1. Percorrer</b> (<code>ft_list_size</code>, <code>ft_list_foreach</code>): um ponteiro que avança até <code>NULL</code>. Funciona com a lista vazia sem caso especial.</p>
<pre>while (lst)
{
	f(lst-&gt;data);        /* o data, não o nó */
	lst = lst-&gt;next;
}</pre>
<p><b>2. Apagar</b> (<code>ft_list_remove_if</code>): o primeiro nó pode ir embora, por isso recebes <code>t_list **</code>. Com um ponteiro para o «sítio onde está o ponteiro», o início e o meio tratam-se igual:</p>
<pre>while (*cur)
{
	if (cmp((*cur)-&gt;data, data_ref) == 0)
	{
		tmp = *cur;
		*cur = tmp-&gt;next;    /* religa por cima do nó */
		free(tmp);           /* e NÃO avança: o seguinte ainda não foi visto */
	}
	else
		cur = &amp;(*cur)-&gt;next;
}</pre>
<p><b>3. Ordenar</b> (<code>sort_list</code>): não mexas nos <code>next</code>; troca os <code>data</code> de dois nós vizinhos fora de ordem e recomeça do início. Repara no <code>cmp</code>: devolve diferente de 0 quando o par <b>está</b> em ordem, por isso trocas quando dá 0. Devolve o início da lista.</p>`,
      en: h`<p>Every list exercise at the exam is one of these three patterns.</p>
<p><b>1. Walking</b> (<code>ft_list_size</code>, <code>ft_list_foreach</code>): a pointer that moves on until <code>NULL</code>. It works on an empty list with no special case.</p>
<pre>while (lst)
{
	f(lst-&gt;data);        /* the data, not the node */
	lst = lst-&gt;next;
}</pre>
<p><b>2. Removing</b> (<code>ft_list_remove_if</code>): the first node may go, so you get a <code>t_list **</code>. With a pointer to "the place where the pointer is", the start and the middle are handled the same:</p>
<pre>while (*cur)
{
	if (cmp((*cur)-&gt;data, data_ref) == 0)
	{
		tmp = *cur;
		*cur = tmp-&gt;next;    /* link over the node */
		free(tmp);           /* and DON'T move on: the next one hasn't been checked */
	}
	else
		cur = &amp;(*cur)-&gt;next;
}</pre>
<p><b>3. Sorting</b> (<code>sort_list</code>): don't touch the <code>next</code>s; swap the <code>data</code> of two neighbouring nodes out of order and start again from the beginning. Mind the <code>cmp</code>: it returns non-zero when the pair <b>is</b> in order, so you swap when it gives 0. Return the start of the list.</p>`,
    },
  },

  o_intmin: {
    optional: true,
    rate: [3, 'math'],
    title: { pt: 'Onde o overflow aparece nos exercícios', en: 'Where overflow shows up in the exercises' },
    body: {
      pt: h`<p>Um <code>int</code> guarda de <code>-2147483648</code> a <code>2147483647</code>. Passar o limite não dá erro: o valor «dá a volta» ou o comportamento fica indefinido. Os sítios onde isso acontece no exame:</p>
<ul>
<li><b><code>ft_itoa</code>, <code>put_nbr</code></b>: <code>-(-2147483648)</code> não cabe. Copia para <code>long</code> antes de mudar o sinal.</li>
<li><b><code>lcm</code></b>: <code>a * b</code> pode passar o limite mesmo quando o resultado cabe. Divide primeiro: <code>a / pgcd(a, b) * b</code>.</li>
<li><b>Valor absoluto</b> (<code>ft_range</code> com distâncias, <code>max</code>): <code>-n</code> com <code>n == INT_MIN</code> continua negativo.</li>
<li><b>Contar dígitos</b> num ciclo com <code>n *= 10</code>: rebenta perto do limite; conta com <code>n /= 10</code>.</li>
<li><b>Somas grandes</b> (<code>add_prime_sum</code> com números grandes): se a soma pode crescer, usa <code>long</code>.</li>
</ul>
<p>Regra prática: sempre que trocas o sinal ou multiplicas, pergunta-te «e se for o maior ou o menor <code>int</code>?». Se a resposta não for óbvia, usa <code>long</code> nesse cálculo.</p>`,
      en: h`<p>An <code>int</code> holds <code>-2147483648</code> to <code>2147483647</code>. Going past the limit gives no error: the value wraps around or the behaviour becomes undefined. Where it happens at the exam:</p>
<ul>
<li><b><code>ft_itoa</code>, <code>put_nbr</code></b>: <code>-(-2147483648)</code> doesn't fit. Copy into a <code>long</code> before changing the sign.</li>
<li><b><code>lcm</code></b>: <code>a * b</code> may overflow even when the result fits. Divide first: <code>a / gcd(a, b) * b</code>.</li>
<li><b>Absolute value</b> (<code>ft_range</code> with distances, <code>max</code>): <code>-n</code> with <code>n == INT_MIN</code> stays negative.</li>
<li><b>Counting digits</b> in a loop with <code>n *= 10</code>: it blows up near the limit; count with <code>n /= 10</code>.</li>
<li><b>Big sums</b> (<code>add_prime_sum</code> with big numbers): if the sum can grow, use <code>long</code>.</li>
</ul>
<p>Rule of thumb: whenever you flip the sign or multiply, ask "what if it's the biggest or smallest <code>int</code>?". If the answer isn't obvious, use <code>long</code> for that calculation.</p>`,
    },
  },
  o_debug: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Uma bateria de testes em 30 segundos', en: 'A test battery in 30 seconds' },
    body: {
      pt: h`<p>Testar à mão um caso de cada vez é lento e esqueces os difíceis. No terminal do exame tens bash: um ciclo corre todos os casos de uma vez.</p>
<pre>$ for s in "" " " "a" "  hello   world  " $'a\tb' "x y z"
> do ./a.out "$s" | cat -e; done</pre>
<p>E os casos de número de argumentos, que não cabem no ciclo:</p>
<pre>$ ./a.out | cat -e
$ ./a.out "a" "b" | cat -e</pre>
<ul>
<li>Escreve a lista de casos <b>uma vez</b> no início do exame e reutiliza-a com a seta para cima em cada exercício de strings.</li>
<li>Para números: <code>for n in 0 1 -1 42 2147483647 -2147483648; do ./a.out $n | cat -e; done</code>.</li>
<li>Recompila e testa numa só linha: <code>cc -Wall -Wextra -Werror x.c &amp;&amp; ./a.out "teste" | cat -e</code>. O <code>&amp;&amp;</code> não corre o programa antigo se a compilação falhar.</li>
<li>Antes de dizeres que está feito, lê a tua saída <b>contra o enunciado</b>, não contra o que achas que devia sair.</li>
</ul>`,
      en: h`<p>Testing by hand one case at a time is slow and you forget the hard ones. The exam's terminal has bash: a loop runs every case at once.</p>
<pre>$ for s in "" " " "a" "  hello   world  " $'a\tb' "x y z"
> do ./a.out "$s" | cat -e; done</pre>
<p>And the argument-count cases, which don't fit in the loop:</p>
<pre>$ ./a.out | cat -e
$ ./a.out "a" "b" | cat -e</pre>
<ul>
<li>Write the list of cases <b>once</b> at the start of the exam and reuse it with the up arrow for every string exercise.</li>
<li>For numbers: <code>for n in 0 1 -1 42 2147483647 -2147483648; do ./a.out $n | cat -e; done</code>.</li>
<li>Recompile and test in one line: <code>cc -Wall -Wextra -Werror x.c &amp;&amp; ./a.out "test" | cat -e</code>. The <code>&amp;&amp;</code> doesn't run the old program if compiling fails.</li>
<li>Before saying it's done, read your output <b>against the subject</b>, not against what you think it should print.</li>
</ul>`,
    },
  },

  o_errors: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Os erros de compilação do exame e a correção', en: "The exam's compile errors and their fix" },
    body: {
      pt: h`<p>Com <code>-Wall -Wextra -Werror</code> cada aviso é um erro. Estes são os que aparecem sempre; lê só a primeira linha de cada um (ficheiro:linha:coluna) e corrige de cima para baixo, porque um erro costuma provocar os seguintes.</p>
<ul>
<li><code>implicit declaration of function 'write'</code>: falta <code>#include &lt;unistd.h&gt;</code> (<code>malloc</code>/<code>free</code>: <code>&lt;stdlib.h&gt;</code>).</li>
<li><code>unused parameter 'argc'</code>: usa-o, ou escreve <code>(void)argc;</code>.</li>
<li><code>unused variable 'j'</code>: apaga-a.</li>
<li><code>non-void function does not return a value</code> / <code>control reaches end</code>: há um caminho sem <code>return</code>, muitas vezes o caso de erro.</li>
<li><code>comparison of integers of different signs</code>: <code>int</code> contra <code>size_t</code>/<code>unsigned</code>; usa o mesmo tipo dos dois lados.</li>
<li><code>incompatible integer to pointer conversion</code>: <code>write(1, c, 1)</code> em vez de <code>write(1, &amp;c, 1)</code>.</li>
<li><code>variable 'i' is uninitialized when used here</code>: falta <code>i = 0;</code>.</li>
<li><code>using the result of an assignment as a condition</code>: <code>=</code> em vez de <code>==</code>.</li>
<li><code>multiple definition of 'main'</code> / <code>duplicate symbol</code>: deixaste um <code>main</code> num exercício de função.</li>
<li><code>expected ';'</code>: muitas vezes o erro está na linha <b>anterior</b> à indicada.</li>
</ul>`,
      en: h`<p>With <code>-Wall -Wextra -Werror</code> every warning is an error. These are the ones that always show up; read only the first line of each (file:line:column) and fix from top to bottom, because one error usually causes the next ones.</p>
<ul>
<li><code>implicit declaration of function 'write'</code>: <code>#include &lt;unistd.h&gt;</code> is missing (<code>malloc</code>/<code>free</code>: <code>&lt;stdlib.h&gt;</code>).</li>
<li><code>unused parameter 'argc'</code>: use it, or write <code>(void)argc;</code>.</li>
<li><code>unused variable 'j'</code>: delete it.</li>
<li><code>non-void function does not return a value</code> / <code>control reaches end</code>: some path has no <code>return</code>, often the error case.</li>
<li><code>comparison of integers of different signs</code>: <code>int</code> against <code>size_t</code>/<code>unsigned</code>; use the same type on both sides.</li>
<li><code>incompatible integer to pointer conversion</code>: <code>write(1, c, 1)</code> instead of <code>write(1, &amp;c, 1)</code>.</li>
<li><code>variable 'i' is uninitialized when used here</code>: <code>i = 0;</code> is missing.</li>
<li><code>using the result of an assignment as a condition</code>: <code>=</code> instead of <code>==</code>.</li>
<li><code>multiple definition of 'main'</code> / <code>duplicate symbol</code>: you left a <code>main</code> in a function exercise.</li>
<li><code>expected ';'</code>: the mistake is often on the line <b>before</b> the one shown.</li>
</ul>`,
    },
  },

  o_types: {
    optional: true,
    rate: [3, 'math'],
    title: { pt: 'Divisão, resto e conversões que enganam', en: 'Division, remainder and conversions that trick you' },
    body: {
      pt: h`<p>As contas em C não são as da matemática nas pontas. As que aparecem no exame:</p>
<ul>
<li><b>A divisão inteira corta para o zero</b>: <code>7 / 2 == 3</code> e <code>-7 / 2 == -3</code>.</li>
<li><b>O resto tem o sinal do dividendo</b>: <code>-7 % 3 == -1</code>, não 2. Por isso um <code>put_nbr</code> que faz <code>'0' + n % 10</code> com <code>n</code> negativo escreve lixo: trata o sinal primeiro.</li>
<li><b><code>char</code> pode ter sinal</b>: <code>char c = 'z' + 13;</code> dá 135, que num <code>char</code> com sinal fica negativo, e <code>c &gt; 'z'</code> é falso. No <code>rot_13</code> faz as contas com <code>int</code> ou com <code>% 26</code>.</li>
<li><b><code>unsigned</code> nunca é negativo</b>: <code>size_t i; while (i &gt;= 0) i--;</code> é um ciclo infinito (depois do 0 vem um número enorme).</li>
<li><b>Misturar <code>int</code> e <code>unsigned</code></b> converte o <code>int</code>: <code>-1 &lt; 1u</code> é falso.</li>
<li><b>Deslocar até ao bit de sinal</b>: <code>1 &lt;&lt; 31</code> num <code>int</code> é indefinido; usa <code>1u &lt;&lt; 31</code>.</li>
<li><b>Contas com caracteres são contas com números</b>: <code>c - 'a'</code> é a posição no alfabeto (0 a 25), <code>'a' + 'z' - c</code> é o espelho, <code>c - '0'</code> é o valor do algarismo.</li>
</ul>`,
      en: h`<p>Arithmetic in C isn't maths at the edges. The cases that show up at the exam:</p>
<ul>
<li><b>Integer division cuts towards zero</b>: <code>7 / 2 == 3</code> and <code>-7 / 2 == -3</code>.</li>
<li><b>The remainder takes the dividend's sign</b>: <code>-7 % 3 == -1</code>, not 2. So a <code>put_nbr</code> doing <code>'0' + n % 10</code> with a negative <code>n</code> writes garbage: deal with the sign first.</li>
<li><b><code>char</code> may be signed</b>: <code>char c = 'z' + 13;</code> gives 135, which in a signed <code>char</code> becomes negative, and <code>c &gt; 'z'</code> is false. In <code>rot_13</code> do the maths with <code>int</code> or with <code>% 26</code>.</li>
<li><b><code>unsigned</code> is never negative</b>: <code>size_t i; while (i &gt;= 0) i--;</code> loops forever (after 0 comes a huge number).</li>
<li><b>Mixing <code>int</code> and <code>unsigned</code></b> converts the <code>int</code>: <code>-1 &lt; 1u</code> is false.</li>
<li><b>Shifting into the sign bit</b>: <code>1 &lt;&lt; 31</code> on an <code>int</code> is undefined; use <code>1u &lt;&lt; 31</code>.</li>
<li><b>Maths with characters is maths with numbers</b>: <code>c - 'a'</code> is the position in the alphabet (0 to 25), <code>'a' + 'z' - c</code> is the mirror, <code>c - '0'</code> is the digit's value.</li>
</ul>`,
    },
  },

  o_segfault: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Porque é que o programa crasha', en: 'Why the program crashes' },
    body: {
      pt: h`<p>Um <i>segmentation fault</i> é o programa a mexer em memória que não é dele. As causas do costume:</p>
<ul>
<li><b>Ponteiro NULL</b>: usar o resultado de um <code>malloc</code> que falhou, ou <code>lst-&gt;next</code> quando <code>lst</code> já é <code>NULL</code>. Testa antes: <code>while (lst)</code>, não <code>while (lst-&gt;next)</code> sem verificar <code>lst</code>.</li>
<li><b>Fora do array</b>: <code>argv[1]</code> sem testar o <code>argc</code>, <code>s[i - 1]</code> com <code>i == 0</code>, índices negativos.</li>
<li><b>Sem <code>'\0'</code></b>: uma string que não acaba faz os ciclos <code>while (s[i])</code> continuarem pela memória fora.</li>
<li><b>Recursão sem fim</b>: falta o caso de paragem, ou ele nunca é atingido.</li>
<li><b>Escrever numa string literal</b>: <code>char *s = "abc"; s[0] = 'x';</code> crasha, porque <code>"abc"</code> é só de leitura. Os <code>argv[i]</code> podem ser alterados.</li>
</ul>`,
      en: h`<p>A <i>segmentation fault</i> is the program touching memory that isn't its own. The usual causes:</p>
<ul>
<li><b>NULL pointer</b>: using the result of a <code>malloc</code> that failed, or <code>lst-&gt;next</code> when <code>lst</code> is already <code>NULL</code>. Check first: <code>while (lst)</code>, not <code>while (lst-&gt;next)</code> without checking <code>lst</code>.</li>
<li><b>Outside the array</b>: <code>argv[1]</code> without checking <code>argc</code>, <code>s[i - 1]</code> with <code>i == 0</code>, negative indexes.</li>
<li><b>No <code>'\0'</code></b>: a string that doesn't end makes <code>while (s[i])</code> loops run on through memory.</li>
<li><b>Endless recursion</b>: the stopping case is missing, or it's never reached.</li>
<li><b>Writing into a string literal</b>: <code>char *s = "abc"; s[0] = 'x';</code> crashes, because <code>"abc"</code> is read-only. The <code>argv[i]</code> can be changed.</li>
</ul>`,
    },
  },
  o_testmain: {
    optional: true,
    rate: [1, 'logic'],
    title: { pt: 'Testar uma função com o teu próprio main', en: 'Testing a function with your own main' },
    body: {
      pt: h`<p>Nos exercícios de função entregas <b>só a função</b>, mas para a testar precisas de um <code>main</code>. Escreve-o noutro ficheiro, para não te esqueceres de o apagar:</p>
<pre>/* test.c: não se entrega */
#include &lt;stdio.h&gt;

int	ft_strlen(char *s);

int	main(void)
{
	printf("%d\n", ft_strlen("hello"));   /* 5 */
	printf("%d\n", ft_strlen(""));        /* 0 */
	return (0);
}</pre>
<pre>$ gcc -Wall -Wextra -Werror ft_strlen.c test.c && ./a.out</pre>
<ul><li>No teu <code>main</code> de teste podes usar <code>printf</code>, mesmo que a função só possa usar <code>write</code>: o teste não é entregue.</li>
<li>Escreve ao lado de cada chamada o resultado que esperas. Se não sabes o que esperar, ainda não percebeste o enunciado.</li>
<li>Para funções que devolvem <code>malloc</code> (<code>ft_strdup</code>, <code>ft_split</code>, <code>ft_range</code>), imprime o resultado todo, elemento a elemento.</li>
<li>Para listas, constrói 3 nós à mão no <code>main</code> e testa também com <code>NULL</code>.</li></ul>`,
      en: h`<p>In function exercises you hand in <b>only the function</b>, but to test it you need a <code>main</code>. Write it in another file, so you don't forget to delete it:</p>
<pre>/* test.c: not handed in */
#include &lt;stdio.h&gt;

int	ft_strlen(char *s);

int	main(void)
{
	printf("%d\n", ft_strlen("hello"));   /* 5 */
	printf("%d\n", ft_strlen(""));        /* 0 */
	return (0);
}</pre>
<pre>$ gcc -Wall -Wextra -Werror ft_strlen.c test.c && ./a.out</pre>
<ul><li>In your test <code>main</code> you can use <code>printf</code>, even if the function may only use <code>write</code>: the test isn't handed in.</li>
<li>Write next to each call the result you expect. If you don't know what to expect, you haven't understood the subject yet.</li>
<li>For functions that return <code>malloc</code> (<code>ft_strdup</code>, <code>ft_split</code>, <code>ft_range</code>), print the whole result, element by element.</li>
<li>For lists, build 3 nodes by hand in the <code>main</code> and also test with <code>NULL</code>.</li></ul>`,
    },
  },

  o_edge: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Os casos-limite que o grademe testa', en: 'The edge cases grademe tests' },
    body: {
      pt: h`<p>Quase todas as falhas no exame vêm dos mesmos casos. Antes de entregar, passa pela lista do teu tipo de exercício:</p>
<ul>
<li><b>Programas:</b> sem argumentos; 2 ou mais argumentos; <code>""</code>; só espaços; tabs; espaços no início e no fim; vários espaços seguidos.</li>
<li><b>Strings:</b> string vazia; 1 carácter; o carácter procurado no início, no fim, ou ausente; repetidos.</li>
<li><b>Letras:</b> <code>a</code>, <code>z</code>, <code>A</code>, <code>Z</code>; algarismos e pontuação (ficam iguais?).</li>
<li><b>Números:</b> <code>0</code>; negativos; 1 algarismo; <code>2147483647</code> e <code>-2147483648</code>; números com espaços ou <code>+</code> à frente (<code>ft_atoi</code>).</li>
<li><b>Primos e divisores:</b> <code>0</code>, <code>1</code>, <code>2</code>, um primo grande, um quadrado (<code>9</code>, <code>49</code>).</li>
<li><b>malloc:</b> tamanho 0 ou 1; <code>start == end</code>; <code>start &gt; end</code>; não te esqueças do <code>+ 1</code> para o <code>'\0'</code>.</li>
<li><b>Bits:</b> <code>0</code>, <code>1</code>, <code>255</code>, <code>128</code>.</li>
<li><b>Listas:</b> lista vazia; 1 nó; o nó a apagar no início, no fim, ou todos.</li>
</ul>
<p>Um truque: escreve os casos <b>antes</b> do código. Obriga-te a pensar no que o enunciado pede nas pontas.</p>`,
      en: h`<p>Almost every failure at the exam comes from the same cases. Before handing in, go through the list for your kind of exercise:</p>
<ul>
<li><b>Programs:</b> no arguments; 2 or more arguments; <code>""</code>; only spaces; tabs; spaces at the start and end; several spaces in a row.</li>
<li><b>Strings:</b> empty string; 1 character; the character you look for at the start, at the end, or missing; repeats.</li>
<li><b>Letters:</b> <code>a</code>, <code>z</code>, <code>A</code>, <code>Z</code>; digits and punctuation (do they stay the same?).</li>
<li><b>Numbers:</b> <code>0</code>; negatives; 1 digit; <code>2147483647</code> and <code>-2147483648</code>; numbers with spaces or <code>+</code> in front (<code>ft_atoi</code>).</li>
<li><b>Primes and divisors:</b> <code>0</code>, <code>1</code>, <code>2</code>, a big prime, a square (<code>9</code>, <code>49</code>).</li>
<li><b>malloc:</b> size 0 or 1; <code>start == end</code>; <code>start &gt; end</code>; don't forget the <code>+ 1</code> for the <code>'\0'</code>.</li>
<li><b>Bits:</b> <code>0</code>, <code>1</code>, <code>255</code>, <code>128</code>.</li>
<li><b>Lists:</b> empty list; 1 node; the node to remove at the start, at the end, or all of them.</li>
</ul>
<p>A trick: write the cases <b>before</b> the code. It makes you think about what the subject asks at the edges.</p>`,
    },
  },

  o_patterns: {
    optional: true,
    rate: [2, 'logic'],
    title: { pt: 'Os moldes que se repetem', en: 'The templates that keep coming back' },
    body: {
      pt: h`<p>Os exercícios do exame são variações de poucos esqueletos. Se os souberes de cor, começas cada exercício já com metade feita.</p>
<p><b>1. Programa com 1 argumento</b></p>
<pre>if (argc == 2)
{
	/* trabalho com argv[1] */
}
write(1, "\n", 1);
return (0);</pre>
<p><b>2. Percorrer as palavras</b> (<code>epur_str</code>, <code>str_capitalizer</code>, <code>rev_wstr</code>…)</p>
<pre>while (s[i])
{
	while (s[i] == ' ' || s[i] == '\t')   /* salta os espaços */
		i++;
	start = i;
	while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')   /* atravessa a palavra */
		i++;
	/* a palavra vai de start a i - 1 (pode ser vazia no fim) */
}</pre>
<p><b>3. Contar, alocar, encher</b> (<code>ft_strdup</code>, <code>ft_range</code>, <code>ft_itoa</code>, <code>ft_split</code>)</p>
<pre>len = /* 1. contar */;
res = malloc(sizeof(*res) * (len + 1));   /* 2. alocar (+1 para o '\0' ou NULL) */
if (!res)
	return (NULL);
/* 3. encher e terminar: res[len] = '\0'; */</pre>
<p><b>4. Percorrer uma lista</b></p>
<pre>while (lst)
{
	/* usar lst-&gt;data */
	lst = lst-&gt;next;
}</pre>
<p><b>5. Algarismos de um número</b> (<code>put_nbr</code>, <code>print_hex</code>, <code>ft_itoa</code>): <code>n % base</code> dá o último, <code>n / base</code> tira-o. Com recursão saem pela ordem certa.</p>
<p><b>6. Tabela de vistos</b> (<code>inter</code>, <code>union</code>): <code>int seen[256]</code> a 0, ver, escrever, marcar.</p>`,
      en: h`<p>The exam's exercises are variations of a few skeletons. If you know them by heart, you start each exercise with half of it done.</p>
<p><b>1. Program with 1 argument</b></p>
<pre>if (argc == 2)
{
	/* work with argv[1] */
}
write(1, "\n", 1);
return (0);</pre>
<p><b>2. Walking through the words</b> (<code>epur_str</code>, <code>str_capitalizer</code>, <code>rev_wstr</code>…)</p>
<pre>while (s[i])
{
	while (s[i] == ' ' || s[i] == '\t')   /* skip the spaces */
		i++;
	start = i;
	while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')   /* cross the word */
		i++;
	/* the word goes from start to i - 1 (may be empty at the end) */
}</pre>
<p><b>3. Count, allocate, fill</b> (<code>ft_strdup</code>, <code>ft_range</code>, <code>ft_itoa</code>, <code>ft_split</code>)</p>
<pre>len = /* 1. count */;
res = malloc(sizeof(*res) * (len + 1));   /* 2. allocate (+1 for the '\0' or NULL) */
if (!res)
	return (NULL);
/* 3. fill and end it: res[len] = '\0'; */</pre>
<p><b>4. Walking a list</b></p>
<pre>while (lst)
{
	/* use lst-&gt;data */
	lst = lst-&gt;next;
}</pre>
<p><b>5. Digits of a number</b> (<code>put_nbr</code>, <code>print_hex</code>, <code>ft_itoa</code>): <code>n % base</code> gives the last one, <code>n / base</code> removes it. With recursion they come out in the right order.</p>
<p><b>6. Seen table</b> (<code>inter</code>, <code>union</code>): <code>int seen[256]</code> at 0, check, write, mark.</p>`,
    },
  },
};
