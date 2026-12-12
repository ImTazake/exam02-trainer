// Optional trail lessons to read, one at the end of each unit: what makes each of the
// unit's exam exercises fail, taken from the subjects. They don't count for the progress.
import { h } from './helpers.js';

const trap = (rate, pt, en, bodyPt, bodyEn) => ({
  optional: true,
  rate,
  title: { pt: `Armadilhas: ${pt}`, en: `Traps: ${en}` },
  body: {
    pt: h`<p>O que costuma fazer falhar cada exercício desta unidade. Lê antes de fazeres o exercício e outra vez antes de o entregares.</p><ul class="traps">${bodyPt}</ul>`,
    en: h`<p>What usually makes each exercise of this unit fail. Read it before doing the exercise and again before handing it in.</p><ul class="traps">${bodyEn}</ul>`,
  },
});

export const TRAPS = {
  t_basics: trap([2, 'logic'], 'primeiros passos', 'first steps',
    h`<li><b><code>ft_putstr</code></b>: sem <code>\n</code> no fim; só a função, sem <code>main</code>.</li>
<li><b><code>ft_strlen</code></b>: com <code>""</code> devolve 0; devolve <code>int</code>, como no protótipo.</li>
<li><b><code>first_word</code></b>: salta espaços <b>e tabs</b> no início; a palavra acaba num espaço, num tab ou no fim; <code>"   "</code> dá só <code>\n</code>; argumentos a mais ou a menos dão só <code>\n</code>.</li>
<li><b><code>ft_strcpy</code></b>: copia também o <code>'\0'</code>; devolve o <code>s1</code> original, não um ponteiro que avançou durante a cópia.</li>
<li><b><code>ft_swap</code></b>: troca os valores (<code>*a</code>, <code>*b</code>) com uma variável temporária; trocar os ponteiros <code>a</code> e <code>b</code> não muda nada fora da função.</li>`,
    h`<li><b><code>ft_putstr</code></b>: no <code>\n</code> at the end; just the function, no <code>main</code>.</li>
<li><b><code>ft_strlen</code></b>: <code>""</code> returns 0; it returns <code>int</code>, as in the prototype.</li>
<li><b><code>first_word</code></b>: skip spaces <b>and tabs</b> at the start; the word ends at a space, a tab or the end; <code>"   "</code> gives just <code>\n</code>; too many or too few arguments give just <code>\n</code>.</li>
<li><b><code>ft_strcpy</code></b>: copy the <code>'\0'</code> too; return the original <code>s1</code>, not a pointer that moved during the copy.</li>
<li><b><code>ft_swap</code></b>: swap the values (<code>*a</code>, <code>*b</code>) through a temporary variable; swapping the pointers <code>a</code> and <code>b</code> changes nothing outside the function.</li>`),

  t_letters: trap([2, 'both'], 'letras', 'letters',
    h`<li><b><code>ulstr</code></b>: só troca letras; algarismos e pontuação ficam iguais.</li>
<li><b><code>repeat_alpha</code></b>: as maiúsculas também repetem (<code>A</code> uma vez, <code>B</code> duas); escreve sempre a própria letra, não a minúscula.</li>
<li><b><code>rotone</code></b>: <code>z</code> → <code>a</code> e <code>Z</code> → <code>A</code>; testa com <code>"Zz"</code>.</li>
<li><b><code>rot_13</code></b>: <code>c + 13</code> num <code>char</code> passa de 127 a partir de <code>'s'</code> e fica negativo; usa <code>(c - 'a' + 13) % 26 + 'a'</code>, que nunca sai do alfabeto.</li>
<li><b><code>alpha_mirror</code></b>: <code>'a' + 'z' - c</code> (e <code>'A' + 'Z' - c</code>); mantém maiúsculas e minúsculas.</li>
<li><b><code>search_and_replace</code></b>: tem de haver exatamente 3 argumentos (<code>argc == 4</code>) e o 2.º e o 3.º com <b>um só</b> carácter: <code>"an"</code> dá só <code>\n</code>.</li>
<li><b><code>rev_print</code></b>: começa em <code>len - 1</code>, não no <code>'\0'</code>; com <code>""</code> sai só <code>\n</code>.</li>`,
    h`<li><b><code>ulstr</code></b>: only letters change; digits and punctuation stay the same.</li>
<li><b><code>repeat_alpha</code></b>: upper case repeats too (<code>A</code> once, <code>B</code> twice); always write the letter itself, not its lower case.</li>
<li><b><code>rotone</code></b>: <code>z</code> → <code>a</code> and <code>Z</code> → <code>A</code>; test with <code>"Zz"</code>.</li>
<li><b><code>rot_13</code></b>: <code>c + 13</code> in a <code>char</code> goes past 127 from <code>'s'</code> on and turns negative; use <code>(c - 'a' + 13) % 26 + 'a'</code>, which never leaves the alphabet.</li>
<li><b><code>alpha_mirror</code></b>: <code>'a' + 'z' - c</code> (and <code>'A' + 'Z' - c</code>); keep upper and lower case.</li>
<li><b><code>search_and_replace</code></b>: there must be exactly 3 arguments (<code>argc == 4</code>) and the 2nd and 3rd must have <b>a single</b> character: <code>"an"</code> gives just <code>\n</code>.</li>
<li><b><code>rev_print</code></b>: start at <code>len - 1</code>, not at the <code>'\0'</code>; <code>""</code> gives just <code>\n</code>.</li>`),

  t_numbers: trap([3, 'math'], 'números', 'numbers',
    h`<li><b><code>fizzbuzz</code></b>: testa o 15 (<code>% 15</code>, ou <code>% 3</code> e <code>% 5</code> juntos) <b>antes</b> do 3 e do 5; os números vão até 100, por isso precisas de escrever números de vários algarismos.</li>
<li><b><code>ft_atoi</code></b>: os espaços iniciais incluem <code>\t \n \v \f \r</code>; só <b>um</b> sinal (<code>"+-5"</code> dá 0); pára no primeiro carácter que não é algarismo.</li>
<li><b><code>do_op</code></b>: <code>atoi</code> e <code>printf</code> são permitidos, usa-os; o operador é <code>argv[2][0]</code>.</li>
<li><b><code>paramsum</code></b>: é <code>argc - 1</code>; com 10 ou mais argumentos tem 2 algarismos, por isso precisa de um <code>put_nbr</code>.</li>
<li><b><code>tab_mult</code></b>: o formato é <code>1 x 9 = 9</code>, com os espaços; só <code>write</code>: o teu <code>atoi</code> e o teu <code>put_nbr</code>.</li>
<li><b><code>pgcd</code></b>: Euclides (<code>a % b</code> até dar 0); <code>printf</code> e <code>atoi</code> são permitidos.</li>
<li><b><code>lcm</code></b>: se algum é 0, devolve 0; calcula <code>a / pgcd * b</code> para não passar o limite.</li>
<li><b><code>add_prime_sum</code></b>: com argumentos errados ou número não positivo mostra <b><code>0\n</code></b>, não só <code>\n</code>; o 1 não é primo.</li>
<li><b><code>fprime</code></b>: divide pelo mesmo fator enquanto der (<code>8</code> → <code>2*2*2</code>); o 1 mostra <code>1</code>; o <code>*</code> só aparece entre fatores.</li>
<li><b><code>print_hex</code></b>: o 0 mostra <code>0</code> (um ciclo «enquanto <code>n &gt; 0</code>» não escreve nada); letras minúsculas; só <code>write</code>.</li>
<li><b><code>ft_atoi_base</code></b>: maiúsculas também contam; o <code>-</code> só é sinal no primeiro carácter; um algarismo maior ou igual à base também pára a leitura.</li>`,
    h`<li><b><code>fizzbuzz</code></b>: check 15 (<code>% 15</code>, or <code>% 3</code> and <code>% 5</code> together) <b>before</b> 3 and 5; numbers go up to 100, so you need to write multi-digit numbers.</li>
<li><b><code>ft_atoi</code></b>: leading whitespace includes <code>\t \n \v \f \r</code>; only <b>one</b> sign (<code>"+-5"</code> gives 0); stop at the first character that isn't a digit.</li>
<li><b><code>do_op</code></b>: <code>atoi</code> and <code>printf</code> are allowed, use them; the operator is <code>argv[2][0]</code>.</li>
<li><b><code>paramsum</code></b>: it's <code>argc - 1</code>; with 10 or more arguments it has 2 digits, so it needs a <code>put_nbr</code>.</li>
<li><b><code>tab_mult</code></b>: the format is <code>1 x 9 = 9</code>, with the spaces; only <code>write</code>: your own <code>atoi</code> and <code>put_nbr</code>.</li>
<li><b><code>pgcd</code></b>: Euclid (<code>a % b</code> until it's 0); <code>printf</code> and <code>atoi</code> are allowed.</li>
<li><b><code>lcm</code></b>: if either is 0, return 0; compute <code>a / gcd * b</code> so it doesn't overflow.</li>
<li><b><code>add_prime_sum</code></b>: with wrong arguments or a non-positive number it prints <b><code>0\n</code></b>, not just <code>\n</code>; 1 isn't prime.</li>
<li><b><code>fprime</code></b>: keep dividing by the same factor while it works (<code>8</code> → <code>2*2*2</code>); 1 prints <code>1</code>; the <code>*</code> only goes between factors.</li>
<li><b><code>print_hex</code></b>: 0 prints <code>0</code> (a "while <code>n &gt; 0</code>" loop writes nothing); lower-case letters; only <code>write</code>.</li>
<li><b><code>ft_atoi_base</code></b>: upper case counts too; <code>-</code> is a sign only as the first character; a digit greater than or equal to the base also stops the reading.</li>`),

  t_search: trap([2, 'logic'], 'procurar e comparar', 'searching and comparing',
    h`<li><b><code>inter</code></b>: pela ordem da <b>primeira</b> string; marca o carácter depois de o escrever, senão repetidos da 1.ª saem duas vezes.</li>
<li><b><code>union</code></b>: <b>uma só</b> tabela para as duas strings: primeiro a 1.ª, depois a 2.ª.</li>
<li><b><code>ft_strcmp</code></b>: avança enquanto são iguais e <b>não</b> acabaram; devolve a diferença no primeiro carácter diferente (o <code>'\0'</code> conta), calculada com <code>unsigned char</code>.</li>
<li><b><code>ft_strcspn</code> / <code>ft_strspn</code></b>: devolvem <code>size_t</code> (<code>#include &lt;stddef.h&gt;</code>); para cada carácter de <code>s</code>, um ciclo interior no conjunto; o <code>'\0'</code> não faz parte do conjunto.</li>
<li><b><code>ft_strpbrk</code></b>: devolve um ponteiro <b>para dentro</b> de <code>s1</code> (<code>&amp;s1[i]</code>), ou <code>NULL</code>.</li>
<li><b><code>wdmatch</code></b>: um índice em cada string; o da 2.ª avança sempre, o da 1.ª só quando bate; no fim, escreve a 1.ª só se o índice dela chegou ao <code>'\0'</code>.</li>
<li><b><code>hidenp</code></b>: a mesma ideia, mas escreve <code>1</code> ou <code>0</code>; a string vazia está escondida em qualquer uma (dá <code>1</code>).</li>`,
    h`<li><b><code>inter</code></b>: in the order of the <b>first</b> string; mark the character after writing it, or repeats in the 1st come out twice.</li>
<li><b><code>union</code></b>: <b>a single</b> table for both strings: first the 1st, then the 2nd.</li>
<li><b><code>ft_strcmp</code></b>: move on while they're equal and <b>haven't</b> ended; return the difference at the first different character (the <code>'\0'</code> counts), computed with <code>unsigned char</code>.</li>
<li><b><code>ft_strcspn</code> / <code>ft_strspn</code></b>: they return <code>size_t</code> (<code>#include &lt;stddef.h&gt;</code>); for each character of <code>s</code>, an inner loop over the set; the <code>'\0'</code> isn't part of the set.</li>
<li><b><code>ft_strpbrk</code></b>: return a pointer <b>into</b> <code>s1</code> (<code>&amp;s1[i]</code>), or <code>NULL</code>.</li>
<li><b><code>wdmatch</code></b>: one index in each string; the 2nd's always moves on, the 1st's only on a match; at the end, write the 1st only if its index reached the <code>'\0'</code>.</li>
<li><b><code>hidenp</code></b>: same idea, but write <code>1</code> or <code>0</code>; the empty string is hidden in any string (gives <code>1</code>).</li>`),

  t_words: trap([3, 'logic'], 'palavras', 'words',
    h`<li><b><code>last_word</code></b>: ignora os espaços e tabs do fim (<code>"olá mundo "</code> → <code>mundo</code>); sem palavras, só <code>\n</code>. Mais simples de trás para a frente: salta separadores, marca o fim, recua até ao início da palavra.</li>
<li><b><code>epur_str</code></b>: nunca escrevas um espaço depois de uma palavra; escreve-o <b>antes</b> de cada palavra que não seja a primeira. Assim não sobra nenhum no fim.</li>
<li><b><code>expand_str</code></b>: o mesmo com três espaços; sem palavras, só <code>\n</code>.</li>
<li><b><code>str_capitalizer</code></b>: <b>cada argumento</b> na sua linha; põe tudo em minúsculas e só sobe a letra que vem a seguir a espaço, tab ou início; <code>__SecONd</code> fica <code>__second</code>; sem argumentos, só <code>\n</code>.</li>
<li><b><code>rstr_capitalizer</code></b>: sobe a letra cujo carácter <b>seguinte</b> é espaço, tab ou <code>'\0'</code>; testa <code>s[i + 1]</code> só depois de saberes que <code>s[i]</code> não é o fim.</li>
<li><b><code>camel_to_snake</code></b>: não precisas do <code>malloc</code> que é permitido: escreve diretamente, <code>_</code> e a minúscula para cada maiúscula.</li>
<li><b><code>snake_to_camel</code></b>: também se escreve diretamente: salta o <code>_</code> e escreve a seguinte em maiúscula.</li>`,
    h`<li><b><code>last_word</code></b>: ignore trailing spaces and tabs (<code>"olá mundo "</code> → <code>mundo</code>); no words gives just <code>\n</code>. Simpler going backwards: skip separators, mark the end, walk back to the start of the word.</li>
<li><b><code>epur_str</code></b>: never write a space after a word; write it <b>before</b> every word except the first. Then none is left over at the end.</li>
<li><b><code>expand_str</code></b>: the same with three spaces; no words gives just <code>\n</code>.</li>
<li><b><code>str_capitalizer</code></b>: <b>each argument</b> on its own line; lower everything and only raise the letter after a space, a tab or the start; <code>__SecONd</code> becomes <code>__second</code>; no arguments gives just <code>\n</code>.</li>
<li><b><code>rstr_capitalizer</code></b>: raise the letter whose <b>next</b> character is a space, a tab or <code>'\0'</code>; check <code>s[i + 1]</code> only once you know <code>s[i]</code> isn't the end.</li>
<li><b><code>camel_to_snake</code></b>: you don't need the <code>malloc</code> you're allowed: write directly, <code>_</code> and the lower case for each capital.</li>
<li><b><code>snake_to_camel</code></b>: also written directly: skip the <code>_</code> and write the next one in upper case.</li>`),

  t_memory: trap([3, 'both'], 'memória e arrays', 'memory and arrays',
    h`<li><b><code>ft_strdup</code></b>: <code>malloc(len + 1)</code>, copia o <code>'\0'</code>, devolve <code>NULL</code> se o <code>malloc</code> falhar.</li>
<li><b><code>ft_strrev</code></b>: troca <code>s[i]</code> com <code>s[j]</code> enquanto <code>i &lt; j</code> (até ao fim troca tudo duas vezes e fica igual); devolve o mesmo ponteiro.</li>
<li><b><code>max</code></b>: começa em <code>tab[0]</code>, não em 0 (com tudo negativo dava 0); <code>len == 0</code> devolve 0.</li>
<li><b><code>ft_range</code></b>: o tamanho é <code>|end - start| + 1</code>; o passo é <code>+1</code> ou <code>-1</code> conforme a direção (<code>(0, -3)</code> → <code>0 -1 -2 -3</code>).</li>
<li><b><code>ft_rrange</code></b>: o mesmo tamanho, a começar em <code>end</code> e a andar para <code>start</code>.</li>
<li><b><code>ft_itoa</code></b>: <code>-2147483648</code> (usa <code>long</code>); <code>0</code> → <code>"0"</code> (conta pelo menos um algarismo); o <code>-</code> conta para o tamanho; enche de trás para a frente.</li>
<li><b><code>ft_split</code></b>: separadores são espaço, tab <b>e</b> <code>\n</code>; separadores seguidos não dão palavras vazias; aloca <code>palavras + 1</code> ponteiros (<code>sizeof(char *)</code>) e termina com <code>NULL</code>.</li>
<li><b><code>rev_wstr</code></b>: não precisas de <code>malloc</code>: percorre de trás para a frente e escreve cada palavra quando lhe encontras o início; um espaço só <b>entre</b> palavras.</li>
<li><b><code>rostring</code></b>: só conta o 1.º argumento; os espaços repetidos ficam um só; com uma só palavra, escreve-a sem espaço a mais.</li>
<li><b><code>sort_int_tab</code></b>: bubble sort com troca; funciona com <code>size</code> 0 e 1; não percas os repetidos.</li>`,
    h`<li><b><code>ft_strdup</code></b>: <code>malloc(len + 1)</code>, copy the <code>'\0'</code>, return <code>NULL</code> if <code>malloc</code> fails.</li>
<li><b><code>ft_strrev</code></b>: swap <code>s[i]</code> with <code>s[j]</code> while <code>i &lt; j</code> (going all the way swaps everything twice and nothing changes); return the same pointer.</li>
<li><b><code>max</code></b>: start from <code>tab[0]</code>, not 0 (all negative would give 0); <code>len == 0</code> returns 0.</li>
<li><b><code>ft_range</code></b>: the size is <code>|end - start| + 1</code>; the step is <code>+1</code> or <code>-1</code> depending on the direction (<code>(0, -3)</code> → <code>0 -1 -2 -3</code>).</li>
<li><b><code>ft_rrange</code></b>: same size, starting at <code>end</code> and moving towards <code>start</code>.</li>
<li><b><code>ft_itoa</code></b>: <code>-2147483648</code> (use <code>long</code>); <code>0</code> → <code>"0"</code> (count at least one digit); the <code>-</code> counts for the size; fill from the back.</li>
<li><b><code>ft_split</code></b>: separators are space, tab <b>and</b> <code>\n</code>; separators in a row give no empty words; allocate <code>words + 1</code> pointers (<code>sizeof(char *)</code>) and end with <code>NULL</code>.</li>
<li><b><code>rev_wstr</code></b>: no <code>malloc</code> needed: walk backwards and write each word when you find its start; one space only <b>between</b> words.</li>
<li><b><code>rostring</code></b>: only the 1st argument counts; repeated spaces become one; with a single word, write it with no extra space.</li>
<li><b><code>sort_int_tab</code></b>: bubble sort with swaps; works with <code>size</code> 0 and 1; don't lose the repeats.</li>`),

  t_bits: trap([3, 'math'], 'bits', 'bits',
    h`<li><b><code>is_power_of_2</code></b>: o 0 não é; <code>n &amp; (n - 1)</code> é 0 só para potências de 2; o parâmetro é <code>unsigned int</code>.</li>
<li><b><code>print_bits</code></b>: do bit 7 para o 0; os 8 bits sempre, com os zeros à esquerda; <b>sem</b> <code>\n</code>.</li>
<li><b><code>reverse_bits</code></b>: exatamente 8 voltas, não «até dar 0»; devolve <code>unsigned char</code>.</li>
<li><b><code>swap_bits</code></b>: <code>(octet &gt;&gt; 4) | (octet &lt;&lt; 4)</code>; o <code>unsigned char</code> do retorno corta o que sobra à esquerda.</li>
<li><b><code>options</code></b>: lê os argumentos <b>por ordem</b> e pára no primeiro problema: um <code>h</code> mostra a ajuda, um carácter que não é <code>a</code>–<code>z</code> mostra <code>Invalid Option</code>; só os argumentos que começam por <code>-</code> têm opções; 32 bits em 4 grupos de 8, do bit 31 para o 0.</li>`,
    h`<li><b><code>is_power_of_2</code></b>: 0 isn't one; <code>n &amp; (n - 1)</code> is 0 only for powers of 2; the parameter is <code>unsigned int</code>.</li>
<li><b><code>print_bits</code></b>: from bit 7 down to 0; always 8 bits, with the leading zeros; <b>no</b> <code>\n</code>.</li>
<li><b><code>reverse_bits</code></b>: exactly 8 turns, not "until it's 0"; return <code>unsigned char</code>.</li>
<li><b><code>swap_bits</code></b>: <code>(octet &gt;&gt; 4) | (octet &lt;&lt; 4)</code>; the <code>unsigned char</code> return type cuts what's left on the left.</li>
<li><b><code>options</code></b>: read the arguments <b>in order</b> and stop at the first problem: an <code>h</code> shows the help, a character that isn't <code>a</code>–<code>z</code> shows <code>Invalid Option</code>; only arguments starting with <code>-</code> carry options; 32 bits in 4 groups of 8, from bit 31 down to 0.</li>`),

  t_lists: trap([3, 'logic'], 'listas e recursão', 'lists and recursion',
    h`<li><b><code>ft_list_size</code></b>: <code>while (lst)</code>, não <code>while (lst-&gt;next)</code>; a lista vazia dá 0. No exame entregas também o <code>ft_list.h</code>.</li>
<li><b><code>ft_list_foreach</code></b>: chama <code>f(lst-&gt;data)</code>, com o <b>data</b>, não com o nó.</li>
<li><b><code>sort_list</code></b>: troca os <code>data</code>, não os nós; troca quando <code>cmp(a, b) == 0</code> (fora de ordem) e recomeça do início; devolve o início. O <code>list.h</code> é dado e não o entregas.</li>
<li><b><code>ft_list_remove_if</code></b>: recebe <code>t_list **</code> porque o primeiro pode sair; faz <code>free</code> de cada nó removido; depois de remover <b>não</b> avances (podem vir dois seguidos).</li>
<li><b><code>flood_fill</code></b>: guarda o carácter da casa inicial e só pinta casas iguais a esse; verifica os limites (<code>x &lt; 0</code>, <code>x &gt;= size.x</code>…) <b>antes</b> de ler <code>tab[y][x]</code>; marca a casa antes de chamar as 4 vizinhas; sem diagonais. É <code>tab[y][x]</code>, linha primeiro.</li>`,
    h`<li><b><code>ft_list_size</code></b>: <code>while (lst)</code>, not <code>while (lst-&gt;next)</code>; an empty list gives 0. At the exam you also hand in <code>ft_list.h</code>.</li>
<li><b><code>ft_list_foreach</code></b>: call <code>f(lst-&gt;data)</code>, with the <b>data</b>, not the node.</li>
<li><b><code>sort_list</code></b>: swap the <code>data</code>, not the nodes; swap when <code>cmp(a, b) == 0</code> (out of order) and start over; return the start. <code>list.h</code> is given and you don't hand it in.</li>
<li><b><code>ft_list_remove_if</code></b>: it gets <code>t_list **</code> because the first node may go; <code>free</code> each removed node; after removing, <b>don't</b> move on (two may come in a row).</li>
<li><b><code>flood_fill</code></b>: keep the starting cell's character and only paint cells equal to it; check the bounds (<code>x &lt; 0</code>, <code>x &gt;= size.x</code>…) <b>before</b> reading <code>tab[y][x]</code>; mark the cell before calling the 4 neighbours; no diagonals. It's <code>tab[y][x]</code>, row first.</li>`),
};
