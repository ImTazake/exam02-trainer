// English version of the "learn step by step" steps: id -> [[title, body], ...].
// Same ids and number of steps as steps.pt.js (checked by tools/check-tests.mjs).
const h = String.raw;

export default {
  first_word: [
    ['The idea', h`<p>You get a sentence in <code>argv[1]</code> and must print only the <b>first word</b>, followed by <code>\n</code>.</p>
<p>Think of a cursor <code>i</code> that walks the string in two phases:</p>
<ol><li>skip the spaces and tabs at the start;</li><li>print characters until a space, a tab or the end (<code>'\0'</code>).</li></ol>
<table class="walk"><tr><th>argv[1]</th><th>phase 1 stops at</th><th>prints</th></tr>
<tr><td>"&nbsp;&nbsp;hello world"</td><td>i = 2 ('h')</td><td>hello</td></tr>
<tr><td>"FOR PONY"</td><td>i = 0 ('F')</td><td>FOR</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>Wrong number of arguments</b> (<code>./first_word</code> or <code>./first_word "a" "b"</code>): print only <code>\n</code>.</li>
<li><b>Only spaces</b> (<code>"   "</code>) or empty (<code>""</code>): there is no word, print only <code>\n</code>.</li>
<li><b>Tabs</b> count as spaces: <code>"\t um"</code> gives <code>um</code>.</li>
<li>A word can contain punctuation: <code>"lorem,ipsum"</code> is a single word.</li></ul>
<div class="box tip">The trick to never forget the <code>\n</code>: write it <b>outside</b> the <code>if</code>, at the end of <code>main</code>. It always comes out, word or no word.</div>`],
    ['Step by step', h`<p>1. Only do the work with exactly one argument (<code>argc == 2</code>: the program name + 1).</p>
<p>2. Skip the leading blanks:</p>
<pre>while (argv[1][i] == ' ' || argv[1][i] == '\t')
    i++;</pre>
<p>3. Print while it is neither a blank nor the end:</p>
<pre>while (argv[1][i] &amp;&amp; argv[1][i] != ' ' &amp;&amp; argv[1][i] != '\t')
{
    write(1, &amp;argv[1][i], 1);
    i++;
}</pre>
<div class="box trap"><b>Trap:</b> without the <code>argv[1][i]</code> condition (that is, <code>!= '\0'</code>) the loop goes past the end of the string and reads garbage from memory.</div>`],
    ['Put it together and test', h`<pre>int main(int argc, char **argv)
{
    int i;

    i = 0;
    if (argc == 2)
    {
        /* skip blanks */
        /* print the word */
    }
    write(1, "\n", 1);
    return (0);
}</pre>
<p>In the terminal:</p>
<pre>gcc -Wall -Wextra -Werror first_word.c
./a.out "  hello world" | cat -e     →  hello$
./a.out "   " | cat -e               →  $
./a.out | cat -e                    →  $</pre>
<p>When it looks right, run <code>grademe</code>.</p>`],
  ],
  fizzbuzz: [
    ['The idea', h`<p>A loop from 1 to 100. For each number <code>i</code> you print <b>one</b> of four things, followed by <code>\n</code>:</p>
<table class="walk"><tr><th>condition</th><th>prints</th></tr>
<tr><td>multiple of 3 and 5</td><td>fizzbuzz</td></tr><tr><td>only of 3</td><td>fizz</td></tr>
<tr><td>only of 5</td><td>buzz</td></tr><tr><td>neither</td><td>the number</td></tr></table>
<p>"Multiple of 3" in C is <code>i % 3 == 0</code> (the remainder of the division by 3 is zero).</p>`],
    ['The tricky cases', h`<ul>
<li><b>The order of the tests:</b> test the "3 and 5" case first (<code>i % 15 == 0</code>). If you test 3 first, 15 prints only <code>fizz</code> and never reaches <code>fizzbuzz</code>.</li>
<li><b>Only <code>write</code> is allowed:</b> no <code>printf</code>, so you need your own function to print numbers.</li>
<li>The program ignores its arguments: it always goes from 1 to 100, inclusive.</li></ul>`],
    ['Print a number with write', h`<p><code>write</code> only prints characters. To print 42 you print <code>'4'</code> and then <code>'2'</code>. The shortest way is recursion:</p>
<pre>void put_nbr(int n)
{
    char c;

    if (n &gt;= 10)
        put_nbr(n / 10);   /* the digits on the left first */
    c = n % 10 + '0';      /* the last digit, as a character */
    write(1, &amp;c, 1);
}</pre>
<p>For 42: <code>put_nbr(42)</code> calls <code>put_nbr(4)</code>, which prints <code>'4'</code>; then it comes back and prints <code>42 % 10 = 2</code>.</p>
<div class="box tip"><code>n % 10 + '0'</code> turns the digit 2 into the character <code>'2'</code>, because the digits are consecutive in the ASCII table.</div>`],
    ['Put it together and test', h`<pre>i = 1;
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
./a.out | cat -e     (check 15, 30 and 100)</pre>`],
  ],
  ft_strlen: [
    ['The idea', h`<p>A C string is a row of characters that ends with <code>'\0'</code> (the zero byte). Its length is how many characters come <b>before</b> that <code>'\0'</code>.</p>
<table class="walk"><tr><th>index</th><td>0</td><td>1</td><td>2</td><td>3</td></tr>
<tr><th>"abc"</th><td>'a'</td><td>'b'</td><td>'c'</td><td>'\0'</td></tr></table>
<p>Count until you find the <code>'\0'</code>: when you stop, the index is the length (3).</p>`],
    ['The tricky cases', h`<ul>
<li><b>Empty string</b> (<code>""</code>): the first character is already <code>'\0'</code>, the result is 0.</li>
<li>Spaces and punctuation are normal characters: <code>"42 Lisboa"</code> has 9.</li>
<li>It is a <b>function</b>: you turn in only <code>ft_strlen</code>, with no <code>main</code>.</li></ul>`],
    ['Put it together and test', h`<pre>int ft_strlen(char *str)
{
    int i;

    i = 0;
    while (str[i])     /* the same as str[i] != '\0' */
        i++;
    return (i);
}</pre>
<p>The terminal's <code>main.c</code> calls your function with the argument and prints the result:</p>
<pre>gcc -Wall -Wextra -Werror ft_strlen.c main.c
./a.out "hello"     →  5
./a.out ""          →  0</pre>`],
  ],
  ft_putstr: [
    ['The idea', h`<p>Print a string with <code>write</code>, which only knows how to print bytes. There are two ways:</p>
<ul><li>one <code>write</code> per character, until the <code>'\0'</code>;</li><li>or count the length and make a single <code>write(1, str, len)</code>.</li></ul>
<p>Both are right. The first is the easiest to write without mistakes.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Do not print a <code>\n</code></b>: the subject does not ask for it. The <code>\n</code> you see in the tests comes from <code>main.c</code>.</li>
<li><b>Empty string:</b> prints nothing (the loop does not even start).</li>
<li>The <code>1</code> in <code>write(1, ...)</code> is the standard output (stdout).</li></ul>`],
    ['Put it together and test', h`<pre>#include &lt;unistd.h&gt;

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
<div class="box tip"><code>&amp;str[i]</code> is the address of character <code>i</code>: <code>write</code> needs an address, not the character.</div>
<pre>gcc -Wall -Wextra -Werror ft_putstr.c main.c
./a.out "42 Lisboa" | cat -e     →  42 Lisboa$</pre>`],
  ],
  ft_strcpy: [
    ['The idea', h`<p>Copy <code>s2</code> into <code>s1</code>, one character at a time, <b>including the final <code>'\0'</code></b>, and return <code>s1</code>.</p>
<table class="walk"><tr><th>step</th><th>s1 after</th></tr>
<tr><td>i = 0</td><td>h</td></tr><tr><td>i = 1</td><td>hi</td></tr><tr><td>end: '\0'</td><td>hi\0</td></tr></table>
<p>The space in <code>s1</code> already exists (the caller makes sure it is big enough): no <code>malloc</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Forgetting the <code>'\0'</code>:</b> the <code>while (s2[i])</code> loop stops before it. You must copy it after the loop. The test fills <code>s1</code> with <code>'X'</code>, so a missing <code>'\0'</code> shows up at once as <code>helloXXXX...</code>.</li>
<li><b>Return <code>s1</code></b> (the start of the destination), not <code>s2</code> nor a pointer you already moved.</li>
<li>Empty string: copies only the <code>'\0'</code>.</li></ul>`],
    ['Put it together and test', h`<pre>char *ft_strcpy(char *s1, char *s2)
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
<p>The <code>|ok</code> confirms you returned the right pointer.</p>`],
  ],
  ft_swap: [
    ['The idea', h`<p>Swap the values of two variables that belong to the caller. That is why you get <b>addresses</b> (<code>int *a</code>): if you got only the values, you would swap copies and the caller would see nothing.</p>
<p><code>*a</code> means "the int stored at address <code>a</code>". Reading and writing <code>*a</code> changes the original variable.</p>`],
    ['The temporary variable', h`<p>You cannot do <code>*a = *b; *b = *a;</code>: after the first line the old value of <code>*a</code> is lost. Save it first:</p>
<table class="walk"><tr><th>line</th><th>*a</th><th>*b</th><th>tmp</th></tr>
<tr><td>start</td><td>1</td><td>2</td><td>—</td></tr>
<tr><td>tmp = *a</td><td>1</td><td>2</td><td>1</td></tr>
<tr><td>*a = *b</td><td>2</td><td>2</td><td>1</td></tr>
<tr><td>*b = tmp</td><td>2</td><td>1</td><td>1</td></tr></table>`],
    ['Put it together and test', h`<pre>void ft_swap(int *a, int *b)
{
    int tmp;

    tmp = *a;
    *a = *b;
    *b = tmp;
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_swap.c main.c
./a.out 42 -42     →  -42 42</pre>
<div class="box trap"><b>Trap:</b> <code>int *tmp; *tmp = *a;</code> writes to an address that does not exist. The temporary variable is an <code>int</code>, not a pointer.</div>`],
  ],
  repeat_alpha: [
    ['The idea', h`<p>Each letter is printed as many times as its position in the alphabet: <code>a</code> once, <code>b</code> twice, …, <code>z</code> 26 times. Anything that is not a letter is printed once.</p>
<p>The position comes from character arithmetic:</p>
<pre>'c' - 'a' + 1  =  3
'C' - 'A' + 1  =  3</pre>
<p>Example: <code>"abc"</code> → <code>a</code> + <code>bb</code> + <code>ccc</code> = <code>abbccc</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Uppercase:</b> stays uppercase and repeats by the same rule (<code>'A'</code> = 1).</li>
<li><b>Other characters</b> (digits, spaces, punctuation) come out once.</li>
<li>Wrong arguments → only <code>\n</code>. Empty string → only <code>\n</code>.</li></ul>`],
    ['Step by step', h`<p>For each character <code>c</code> of the string, work out how many times to print it:</p>
<pre>n = 1;
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    n = c - 'a' + 1;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    n = c - 'A' + 1;
while (n-- &gt; 0)
    write(1, &amp;c, 1);</pre>
<div class="box tip">Use a variable <code>char c = argv[1][i];</code> instead of repeating <code>argv[1][i]</code> everywhere: shorter and easier to read.</div>`],
    ['Put it together and test', h`<pre>if (argc == 2)
{
    i = 0;
    while (argv[1][i])
    {
        /* work out n and print c n times */
        i++;
    }
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror repeat_alpha.c
./a.out "abc"              →  abbccc
./a.out "Alex." | cat -e   →  Alllllllllllleeeeexxxxxxxxxxxxxxxxxxxxxxxx.$</pre>`],
  ],
  rev_print: [
    ['The idea', h`<p>Print the string backwards, followed by <code>\n</code>. Two phases:</p>
<ol><li>walk to the end to find the length;</li><li>go back and print from the last character to the first.</li></ol>
<p>For <code>"abc"</code> the length is 3, so you print indexes 2, 1, 0: <code>cba</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>The last character is at <code>len - 1</code></b>, not at <code>len</code> (that is where the <code>'\0'</code> is).</li>
<li><b>Stop at 0, inclusive:</b> the condition is <code>i &gt;= 0</code>, with <code>i</code> an <code>int</code> (an <code>unsigned</code> never goes negative and the loop never ends).</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>if (argc == 2)
{
    i = 0;
    while (argv[1][i])
        i++;
    i--;                       /* last character */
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
    ['The idea', h`<p>Each letter moves 13 places forward in the alphabet, wrapping at the end: <code>a→n</code>, <code>m→z</code>, <code>n→a</code>, <code>z→m</code>. Everything else stays the same.</p>
<p>Since the alphabet has 26 letters, moving 13 forward is the same as moving 13 back. That gives the simplest rule:</p>
<table class="walk"><tr><th>letter</th><th>does</th></tr>
<tr><td>a … m / A … M</td><td>+ 13</td></tr><tr><td>n … z / N … Z</td><td>− 13</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>Uppercase stays uppercase</b> (<code>'Z'</code> → <code>'M'</code>).</li>
<li>Digits, spaces and punctuation do not change.</li>
<li>Do not do <code>c + 13</code> without checking the limit: <code>'z' + 13</code> is not a letter.</li>
<li>Wrong arguments or empty string → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>c = argv[1][i];
if ((c &gt;= 'a' &amp;&amp; c &lt;= 'm') || (c &gt;= 'A' &amp;&amp; c &lt;= 'M'))
    c = c + 13;
else if ((c &gt;= 'n' &amp;&amp; c &lt;= 'z') || (c &gt;= 'N' &amp;&amp; c &lt;= 'Z'))
    c = c - 13;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror rot_13.c
./a.out "My horse is Amazing." | cat -e   →  Zl ubefr vf Nznmvat.$</pre>
<div class="box tip">Applying rot_13 twice gives back the original text: a good way to check yourself.</div>`],
  ],
  rotone: [
    ['The idea', h`<p>Like rot_13 but moving just 1: each letter becomes the next one, and <code>z</code> wraps to <code>a</code>.</p>
<table class="walk"><tr><th>letter</th><th>does</th></tr>
<tr><td>a … y / A … Y</td><td>+ 1</td></tr><tr><td>z / Z</td><td>becomes a / A</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b><code>z</code> and <code>Z</code></b> are the only special case: <code>'z' + 1</code> is <code>'{'</code>, not a letter.</li>
<li>Keep upper/lower case.</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>c = argv[1][i];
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
    ['The idea', h`<p>Three arguments: a string, a letter to look for and a letter to put in its place. Walk the string and print each character, replacing the ones equal to the letter you look for.</p>
<p><code>./a.out "Papache est un sabre" "a" "o"</code> → <code>Popoche est un sobre</code></p>`],
    ['The tricky cases', h`<ul>
<li><b><code>argc</code> must be 4</b> (the program + 3 arguments). Otherwise, only <code>\n</code>.</li>
<li><b>The 2nd and 3rd arguments must be exactly 1 character long.</b> <code>"zaz" "art" "zul"</code> → only <code>\n</code>. Check that <code>argv[2][1] == '\0'</code> and <code>argv[3][1] == '\0'</code>.</li>
<li>If the letter is not in the string, print the string unchanged.</li></ul>
<div class="box trap"><b>Trap:</b> if <code>argv[2]</code> is <code>""</code>, <code>argv[2][1]</code> is already outside the string. Check <code>argv[2][0]</code> first.</div>`],
    ['Put it together and test', h`<pre>if (argc == 4 &amp;&amp; argv[2][0] &amp;&amp; !argv[2][1]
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
    ['The idea', h`<p>Swap uppercase and lowercase. In the ASCII table, each uppercase letter sits exactly 32 places before its lowercase one:</p>
<pre>'a' - 'A'  =  97 - 65  =  32</pre>
<p>So: lowercase → <code>c - 32</code>; uppercase → <code>c + 32</code>. Everything else stays the same.</p>`],
    ['The tricky cases', h`<ul>
<li>Only letters change: <code>'3'</code>, <code>':'</code>, <code>'-'</code> and spaces go through as they are.</li>
<li>Spaces at the end of the string are printed too (see the example with <code>"...  "</code>).</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>c = argv[1][i];
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = c - 32;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = c + 32;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror ulstr.c
./a.out "3:21 Ba  tOut" | cat -e     →  3:21 bA  ToUT$</pre>
<div class="box tip">You can write <code>c - 'a' + 'A'</code> instead of <code>c - 32</code>: it does the same and you do not need to remember the 32.</div>`],
  ],
  alpha_mirror: [
    ['The idea', h`<p>Each letter is replaced by the one "on the opposite side" of the alphabet: <code>a↔z</code>, <code>b↔y</code>, <code>c↔x</code>… If <code>a</code> is position 0 and <code>z</code> is 25, the letter at position <code>p</code> moves to position <code>25 - p</code>.</p>
<p>In C this boils down to a sum:</p>
<pre>new = 'a' + 'z' - c      /* lowercase */
new = 'A' + 'Z' - c      /* uppercase */</pre>
<p>Check: <code>'a' + 'z' - 'd'</code> = <code>'w'</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>Uppercase stays uppercase (<code>'M'</code> → <code>'N'</code>).</li>
<li>Anything that is not a letter stays the same.</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>c = argv[1][i];
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = 'a' + 'z' - c;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = 'A' + 'Z' - c;
write(1, &amp;c, 1);</pre>
<pre>gcc -Wall -Wextra -Werror alpha_mirror.c
./a.out "My horse is Amazing." | cat -e   →  Nb slihv rh Znzarmt.$</pre>`],
  ],
  inter: [
    ['The idea', h`<p>Print the characters that appear <b>in both</b> strings, in the order of the first one and <b>without repeats</b>.</p>
<p>For each character <code>s1[i]</code>, ask two questions:</p>
<ol><li>Did it already appear earlier in <code>s1</code> (positions 0 to i-1)? If so, it was already handled: skip it.</li><li>Is it in <code>s2</code>? If so, print it.</li></ol>
<p><code>"padinton"</code> and <code>"paqefw..."</code>: the second <code>n</code> of padinto<b>n</b> already appeared, so the output is <code>padinto</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Repeats in the first string</b>: print only the first occurrence.</li>
<li><b>Repeats in the second</b> do not matter: appearing once is enough.</li>
<li><code>argc</code> other than 3 → only <code>\n</code>.</li></ul>
<div class="box tip">Another way (faster): an <code>int seen[256]</code> table of zeros. Mark the characters of <code>s2</code> with 1, and when you print a character of <code>s1</code> mark it with 2 so it is not repeated.</div>`],
    ['Step by step', h`<p>A helper that says whether character <code>c</code> is in the first <code>n</code> positions of <code>s</code> (with <code>n = -1</code> for "the whole string"):</p>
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
    ['Put it together and test', h`<pre>gcc -Wall -Wextra -Werror inter.c
./a.out "padinton" "paqefwtdjetyiytjneytjoeyjnejeyj" | cat -e   →  padinto$
./a.out "rien" "cettephrasenecomparerien" | cat -e            →  rien$
./a.out "rien" | cat -e                                       →  $</pre>`],
  ],
  last_word: [
    ['The idea', h`<p>Print the <b>last</b> word. The easiest way is to start from the end:</p>
<ol><li>go to the end of the string;</li><li>step back over the spaces/tabs at the end;</li><li>step back over the word until the previous blank (or the start): that is where the word begins;</li><li>print from there to the next blank.</li></ol>`],
    ['The tricky cases', h`<ul>
<li><b>Spaces at the end</b>: <code>"  lorem,ipsum  "</code> → <code>lorem,ipsum</code>.</li>
<li><b>Only spaces or empty string</b>: no word → only <code>\n</code>.</li>
<li><b>A single word</b>: the word starts at index 0; do not step back to negative indexes.</li>
<li>Tabs count as spaces.</li></ul>`],
    ['Step by step', h`<pre>i = 0;
while (s[i])
    i++;
i--;
while (i &gt;= 0 &amp;&amp; (s[i] == ' ' || s[i] == '\t'))
    i--;                               /* blanks at the end */
while (i &gt;= 0 &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
    i--;                               /* the word */
i++;                                   /* start of the word */
while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
    write(1, &amp;s[i++], 1);</pre>
<div class="box trap"><b>Trap:</b> the order of the conditions matters. <code>i &gt;= 0 &amp;&amp; s[i] ...</code> checks the limit before reading; the other way round you would read <code>s[-1]</code>.</div>`],
    ['Put it together and test', h`<pre>gcc -Wall -Wextra -Werror last_word.c
./a.out "FOR PONY" | cat -e                                   →  PONY$
./a.out "this ... is sparta, then again, maybe    not" | cat -e  →  not$
./a.out "   " | cat -e                                        →  $</pre>`],
  ],
  ft_atoi: [
    ['The idea', h`<p>Turn text into a number, like <code>atoi</code>. Three phases:</p>
<ol><li>skip the leading blanks (space, <code>\t</code>, <code>\n</code>, <code>\v</code>, <code>\f</code>, <code>\r</code>);</li><li>read <b>one</b> optional sign, <code>+</code> or <code>-</code>;</li><li>read digits while there are any, accumulating: <code>res = res * 10 + (c - '0')</code>.</li></ol>
<table class="walk"><tr><th>read</th><th>res</th></tr><tr><td>'4'</td><td>0·10 + 4 = 4</td></tr><tr><td>'2'</td><td>4·10 + 2 = 42</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><code>"   -42"</code> → -42; <code>"+7abc"</code> → 7 (stops at the first non-digit).</li>
<li><b>Only one sign:</b> <code>"--5"</code> and <code>"+-5"</code> give 0.</li>
<li><b>Blanks after the sign</b> are not skipped: <code>"- 5"</code> gives 0.</li>
<li>No digits (<code>"abc"</code>, <code>""</code>) → 0.</li>
<li><b>INT_MIN</b> (<code>"-2147483648"</code>): accumulate in a <code>long</code> and multiply by the sign only at the end, so you never go past the <code>int</code> limit halfway.</li></ul>`],
    ['Put it together and test', h`<pre>int ft_atoi(const char *str)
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
    ['The idea', h`<p>Each uppercase letter marks the start of a new word. Replace each uppercase letter with <code>_</code> + the same letter in lowercase:</p>
<pre>helloWorld  →  hello_world
hereIsACamelCaseWord  →  here_is_a_camel_case_word</pre>
<p>You do not need to build a new string: print straight away with <code>write</code> as you go.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Consecutive uppercase letters</b> (<code>"IsA"</code>): each gets its own <code>_</code> (<code>is_a</code>).</li>
<li>The string comes in lowerCamelCase: the first letter is already lowercase.</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>c = argv[1][i];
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
    ['The idea', h`<p>A calculator: <code>./do_op "123" "*" "456"</code>. Convert the numbers with <code>atoi</code>, look at the operator (<code>argv[2][0]</code>) and print the result with <code>printf("%d\n", ...)</code>.</p>
<table class="walk"><tr><th>argv[2]</th><th>operation</th></tr><tr><td>+</td><td>a + b</td></tr><tr><td>-</td><td>a - b</td></tr><tr><td>*</td><td>a * b</td></tr><tr><td>/</td><td>a / b</td></tr><tr><td>%</td><td>a % b</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><code>argc</code> other than 4 → only <code>\n</code>.</li>
<li>The numbers can be negative: <code>"1" "+" "-43"</code> → <code>-42</code>. <code>atoi</code> handles that.</li>
<li>Division is integer division: <code>9828 / 234</code> = <code>42</code>.</li>
<li>The subject promises valid input: no need to handle division by zero.</li></ul>`],
    ['Put it together and test', h`<pre>#include &lt;stdio.h&gt;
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
        /* ... the other four ... */
    }
    printf("\n");
    return (0);
}</pre>
<pre>gcc -Wall -Wextra -Werror do_op.c
./a.out "123" "*" 456 | cat -e     →  56088$</pre>`],
  ],
  ft_strcmp: [
    ['The idea', h`<p>Compare two strings character by character. While they are equal (and not finished), move on. At the first difference, return the <b>difference between the two characters</b>:</p>
<ul><li>0 if they are equal;</li><li>negative if <code>s1</code> comes first;</li><li>positive if <code>s1</code> comes after.</li></ul>
<p><code>"abc"</code> vs <code>"abd"</code>: stops at index 2 and returns <code>'c' - 'd'</code> = -1.</p>`],
    ['The tricky cases', h`<ul>
<li><b>One is a prefix of the other</b> (<code>"abc"</code> vs <code>"abcd"</code>): you stop when one ends; the difference is <code>'\0' - 'd'</code>, negative. That is correct.</li>
<li>Empty strings: <code>""</code> vs <code>""</code> → 0.</li>
<li>The exact value does not matter, only the sign (the test shows -1, 0 or 1).</li></ul>`],
    ['Put it together and test', h`<pre>int ft_strcmp(char *s1, char *s2)
{
    int i;

    i = 0;
    while (s1[i] &amp;&amp; s1[i] == s2[i])
        i++;
    return ((unsigned char)s1[i] - (unsigned char)s2[i]);
}</pre>
<div class="box tip">You do not need to test <code>s2[i]</code> in the loop: if <code>s1[i] == s2[i]</code> and <code>s1[i]</code> is not <code>'\0'</code>, then <code>s2[i]</code> is not either.</div>
<pre>gcc -Wall -Wextra -Werror ft_strcmp.c main.c
./a.out abc abd     →  -1</pre>`],
  ],
  ft_strcspn: [
    ['The idea', h`<p><code>strcspn(s, reject)</code> counts how many characters at the start of <code>s</code> are <b>not</b> in <code>reject</code>. In other words: the index of the first character of <code>s</code> that is in <code>reject</code> (or the length of <code>s</code>, if none is).</p>
<p><code>("hello", "lo")</code> → 2, because the <code>'l'</code> at index 2 is the first "rejected" one.</p>`],
    ['The tricky cases', h`<ul>
<li>No character in common → returns the length of <code>s</code>.</li>
<li>The first character is already in <code>reject</code> → 0.</li>
<li>Empty <code>reject</code> → length of <code>s</code>.</li>
<li>The return type is <code>size_t</code>: include <code>&lt;stddef.h&gt;</code> (or <code>&lt;string.h&gt;</code>).</li></ul>`],
    ['Put it together and test', h`<pre>size_t ft_strcspn(const char *s, const char *reject)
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
    ['The idea', h`<p>Make a <b>new copy</b> of a string, in memory of your own:</p>
<ol><li>measure the length;</li><li>reserve <code>len + 1</code> bytes with <code>malloc</code> (the +1 is for the <code>'\0'</code>);</li><li>copy the characters and the <code>'\0'</code>;</li><li>return the new pointer.</li></ol>`],
    ['The tricky cases', h`<ul>
<li><b>Forgetting the +1:</b> the <code>'\0'</code> lands outside the block. This site's grademe watches memory and catches it as "you wrote past the end of a block".</li>
<li><b>Forgetting the <code>'\0'</code>:</b> a new block comes full of garbage, so the copy ends with strange characters.</li>
<li><b>If <code>malloc</code> fails</b>, return <code>NULL</code>.</li>
<li>Returning <code>src</code> is not a copy: the test checks the pointer is new.</li></ul>`],
    ['Put it together and test', h`<pre>char *ft_strdup(char *src)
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
    while (i &lt;= len)          /* &lt;= also copies the '\0' */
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
    ['The idea', h`<p><code>strpbrk(s1, s2)</code> looks in <code>s1</code> for the first character that belongs to <code>s2</code> and returns a <b>pointer</b> to it. If there is none, it returns <code>NULL</code>.</p>
<p><code>("hello world", "ow")</code> → pointer to the <code>'o'</code> of hell<b>o</b> (position 4).</p>`],
    ['The tricky cases', h`<ul>
<li>No character in common → <code>NULL</code>, not a pointer to the <code>'\0'</code>.</li>
<li>You return a pointer <b>into <code>s1</code></b>, not a copy.</li>
<li>Since <code>s1</code> is <code>const char *</code> and the return type is <code>char *</code>, cast it: <code>(char *)s1</code>.</li></ul>`],
    ['Put it together and test', h`<pre>char *ft_strpbrk(const char *s1, const char *s2)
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
    ['The idea', h`<p>Reverse the string <b>in place</b>, with no other string. Use two indexes, one at the start and one at the end, swap the characters and move them towards each other until they cross:</p>
<table class="walk"><tr><th>step</th><th>string</th></tr><tr><td>start</td><td>hello</td></tr><tr><td>swap 0↔4</td><td>oellh</td></tr><tr><td>swap 1↔3</td><td>olleh</td></tr><tr><td>2 = 2: stop</td><td>olleh</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li>The end is <code>len - 1</code> (at <code>len</code> is the <code>'\0'</code>, which does not move).</li>
<li>Stop when <code>i &gt;= j</code>: if you went on, you would swap back and end up where you started.</li>
<li>Return the pointer you got (<code>str</code>).</li>
<li>Empty string or 1 character: nothing to swap.</li></ul>`],
    ['Put it together and test', h`<pre>char *ft_strrev(char *str)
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
    ['The idea', h`<p>The opposite of <code>strcspn</code>: <code>strspn(s, accept)</code> counts how many characters at the start of <code>s</code> <b>are all</b> in <code>accept</code>. It stops at the first one that is not.</p>
<p><code>("aabbcd", "ab")</code> → 4: <code>a a b b</code> are in "ab", <code>c</code> is not.</p>`],
    ['The tricky cases', h`<ul>
<li>The first character is not in <code>accept</code> → 0.</li>
<li>All of them are → returns the length of <code>s</code>.</li>
<li>The order in <code>accept</code> does not matter: <code>("hello", "leh")</code> → 4.</li></ul>`],
    ['Put it together and test', h`<pre>size_t ft_strspn(const char *s, const char *accept)
{
    size_t i;
    size_t j;

    i = 0;
    while (s[i])
    {
        j = 0;
        while (accept[j] &amp;&amp; accept[j] != s[i])
            j++;
        if (!accept[j])          /* reached the end: not there */
            return (i);
        i++;
    }
    return (i);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_strspn.c main.c
./a.out aabbcd ab     →  4</pre>`],
  ],
  is_power_of_2: [
    ['The idea', h`<p>The powers of 2 are 1, 2, 4, 8, 16… In binary they have <b>a single bit set</b>:</p>
<table class="walk"><tr><th>n</th><th>binary</th></tr><tr><td>8</td><td>1000</td></tr><tr><td>7</td><td>0111</td></tr><tr><td>8 &amp; 7</td><td>0000</td></tr></table>
<p>Subtracting 1 from a power of 2 clears that bit and sets all the ones below. So <code>n &amp; (n - 1)</code> is 0 only for powers of 2.</p>`],
    ['The tricky cases', h`<ul>
<li><b>0 is not a power of 2</b>, but <code>0 &amp; (0 - 1)</code> is also 0. Handle 0 separately.</li>
<li><b>1 is</b> (2⁰).</li>
<li>The parameter is an <code>unsigned int</code>: 2147483648 (2³¹) is one too.</li></ul>
<div class="box tip">It also works without bit tricks: while <code>n</code> is even, divide by 2; at the end, it is a power of 2 if 1 is left.</div>`],
    ['Put it together and test', h`<pre>int is_power_of_2(unsigned int n)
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
    ['The idea', h`<p>Find the largest value in an array. Start by assuming the largest is the first, and walk through the rest: whenever you find a bigger one, keep it.</p>
<table class="walk"><tr><th>tab</th><td>1</td><td>5</td><td>3</td></tr><tr><th>largest so far</th><td>1</td><td>5</td><td>5</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>Empty array</b> (<code>len == 0</code>): return 0 and do <b>not</b> read <code>tab[0]</code>.</li>
<li><b>All negative</b> (<code>-5 -2 -9</code>): if you started with <code>res = 0</code>, you would return 0, which is not even in the array. Start with <code>tab[0]</code>.</li></ul>`],
    ['Put it together and test', h`<pre>int max(int *tab, unsigned int len)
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
    ['The idea', h`<p>Print the 8 bits of a byte, from the most significant (bit 7) to the least (bit 0). To get bit <code>i</code>: shift the byte <code>i</code> places to the right and look at the last bit.</p>
<pre>(octet &gt;&gt; i) &amp; 1      /* 0 or 1 */</pre>
<p>For 2 (<code>00000010</code>): only <code>i = 1</code> gives 1.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Always 8 digits</b>, with the leading zeros: 0 → <code>00000000</code>.</li>
<li><b>No <code>\n</code></b> at the end (the subject says it in capitals). The <code>\n</code> in the tests comes from <code>main.c</code>.</li>
<li>255 → <code>11111111</code>.</li></ul>`],
    ['Put it together and test', h`<pre>void print_bits(unsigned char octet)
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
    ['The idea', h`<p>Reverse the order of the 8 bits: bit 0 becomes bit 7, bit 1 becomes 6, and so on. <code>0010 0110</code> → <code>0110 0100</code>.</p>
<p>It takes a loop of 8 turns: take the last bit of <code>octet</code> and push it into the result from the right.</p>
<pre>res = (res &lt;&lt; 1) | (octet &amp; 1);   /* the bit goes in */
octet = octet &gt;&gt; 1;               /* next bit */</pre>`],
    ['The tricky cases', h`<ul>
<li><b>Always 8 turns</b>, even if <code>octet</code> reaches 0 earlier: 1 (<code>00000001</code>) must give 128 (<code>10000000</code>).</li>
<li>You return the value; you do not print anything.</li>
<li>Use an <code>unsigned char</code> for the result.</li></ul>`],
    ['Put it together and test', h`<pre>unsigned char reverse_bits(unsigned char octet)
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
    ['The idea', h`<p>The opposite of camel_to_snake: each <code>_</code> disappears and the next letter becomes uppercase.</p>
<pre>hello_world  →  helloWorld</pre>
<p>Walk the string; when you find a <code>_</code>, move to the next letter and print it in uppercase.</p>`],
    ['The tricky cases', h`<ul>
<li>Do not print the <code>_</code>.</li>
<li>The letter after the <code>_</code> comes in lowercase: <code>c - 32</code> (or <code>c - 'a' + 'A'</code>).</li>
<li>Wrong arguments → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>while (s[i])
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
    ['The idea', h`<p>Swap the two halves of the byte: the 4 bits on the left go to the right and vice versa. <code>0100 0001</code> → <code>0001 0100</code>.</p>
<pre>(octet &gt;&gt; 4)    /* the left half moves to the right */
(octet &lt;&lt; 4)    /* the right half moves to the left */</pre>
<p>Combine the two with <code>|</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><code>octet &lt;&lt; 4</code> gets more than 8 bits (it is promoted to <code>int</code>). Since you return an <code>unsigned char</code>, the extra bits fall off. That is correct.</li>
<li>You return the value; you do not print anything.</li></ul>`],
    ['Put it together and test', h`<pre>unsigned char swap_bits(unsigned char octet)
{
    return ((octet &gt;&gt; 4) | (octet &lt;&lt; 4));
}</pre>
<pre>gcc -Wall -Wextra -Werror swap_bits.c main.c
./a.out 65     →  00010100 (20)</pre>`],
  ],
  union: [
    ['The idea', h`<p>Print, without repeats, every character that appears in <b>either</b> string, in the order they appear: first those of <code>s1</code>, then those of <code>s2</code>.</p>
<p>A "did I already print this character?" table solves it all:</p>
<pre>int seen[256] = {0};</pre>
<p>For each character of <code>s1</code> and then of <code>s2</code>: if <code>seen[c]</code> is 0, print it and set <code>seen[c] = 1</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>Use <code>(unsigned char)</code> as the index: characters above 127 would be negative in a <code>char</code>.</li>
<li><code>argc</code> other than 3 → only <code>\n</code>.</li>
<li>Repeats inside the same string also come out only once.</li></ul>`],
    ['Put it together and test', h`<pre>void put_new(char *s, int *seen)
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
/* in main: put_new(argv[1], seen); put_new(argv[2], seen); */</pre>
<pre>gcc -Wall -Wextra -Werror union.c
./a.out zpadinton "paqefwtdjetyiytjneytjoeyjnejeyj" | cat -e   →  zpadintoqefwjy$</pre>`],
  ],
  wdmatch: [
    ['The idea', h`<p>Can you write <code>s1</code> by picking characters from <code>s2</code>, without changing their order? Walk <code>s2</code> once with a cursor in <code>s1</code>: whenever <code>s2[j]</code> is the character you are looking for (<code>s1[i]</code>), move <code>i</code> forward.</p>
<p>If at the end <code>i</code> reached the end of <code>s1</code>, you found them all → print <code>s1</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>Order matters: <code>"faya"</code> in <code>"...bred"</code> fails because the last <code>a</code> does not appear after the <code>y</code>.</li>
<li>If it fails, print only <code>\n</code>.</li>
<li><code>argc</code> other than 3 → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>i = 0;
j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}
if (!s1[i])                 /* reached the end of s1 */
    write(1, s1, i);</pre>
<pre>gcc -Wall -Wextra -Werror wdmatch.c
./a.out "faya" "fgvvfdxcacpolhyghbreda" | cat -e   →  faya$
./a.out "faya" "fgvvfdxcacpolhyghbred" | cat -e    →  $</pre>`],
  ],
  epur_str: [
    ['The idea', h`<p>Print the words separated by <b>exactly one space</b>, with no blanks at the start or the end.</p>
<p>The trick: only print a space <b>before</b> a word, and only if you already printed another one. That way no space is ever left at the end.</p>
<pre>"  this   time  "  →  "this time"</pre>`],
    ['The tricky cases', h`<ul>
<li>Spaces and tabs, at the start, in the middle and at the end.</li>
<li>Only blanks or an empty string → only <code>\n</code>.</li>
<li><code>argc</code> other than 2 → only <code>\n</code>.</li>
<li>Punctuation stuck to a word is part of it (<code>"complex ."</code> has two words: <code>complex</code> and <code>.</code>).</li></ul>`],
    ['Step by step', h`<p>A loop that, each time round, skips blanks and then prints a whole word:</p>
<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\t')
        i++;                         /* skip blanks */
    if (!s[i])
        break;                       /* only blanks were left */
    if (!first)
        write(1, " ", 1);            /* separator before the word */
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
        write(1, &amp;s[i++], 1);
    first = 0;
}</pre>`],
    ['Put it together and test', h`<pre>gcc -Wall -Wextra -Werror epur_str.c
./a.out " this        time it      will     be    more complex  . " | cat -e
→  this time it will be more complex .$
./a.out "   " | cat -e     →  $</pre>
<div class="box tip"><code>expand_str</code> is the same, only the separator changes (three spaces instead of one).</div>`],
  ],
  pgcd: [
    ['The idea', h`<p>The greatest common divisor (GCD) of two numbers is the largest number that divides both. There are two ways:</p>
<ul><li><b>Try them all:</b> start at <code>min(a, b)</code> and go down until you find a <code>d</code> that divides both.</li>
<li><b>Euclid's algorithm</b> (fast): replace <code>(a, b)</code> with <code>(b, a % b)</code> until <code>b</code> is 0; the GCD is <code>a</code>.</li></ul>
<table class="walk"><tr><th>a</th><th>b</th></tr><tr><td>42</td><td>10</td></tr><tr><td>10</td><td>2</td></tr><tr><td>2</td><td>0 → GCD = 2</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><code>argc</code> other than 3 → only <code>\n</code>.</li>
<li>Coprime numbers give 1 (<code>17 3</code>).</li>
<li>Big numbers (close to 2147483647): "try them all" can take too long. Euclid is always fast.</li></ul>`],
    ['Put it together and test', h`<pre>#include &lt;stdio.h&gt;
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
    ['The idea', h`<p>Create with <code>malloc</code> an array with every integer from <code>start</code> to <code>end</code>, both included, and return it.</p>
<ol><li>Size: <code>|end - start| + 1</code>.</li><li>Direction: if <code>start &lt;= end</code>, go up (+1); otherwise go down (−1).</li></ol>
<p><code>(0, -3)</code> → size 4, going down: <code>0 -1 -2 -3</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>The +1 in the size:</b> <code>(0, 0)</code> has one element, not zero.</li>
<li><b>Descending order:</b> <code>start &gt; end</code> is valid and the array goes down.</li>
<li>Check whether <code>malloc</code> returned <code>NULL</code>.</li></ul>`],
    ['Put it together and test', h`<pre>int *ft_range(int start, int end)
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
    ['The idea', h`<p>Add up all the primes from 2 to <code>n</code>. You need two pieces:</p>
<ol><li><b>is it prime?</b> a number <code>p &gt;= 2</code> is prime if no <code>d</code> between 2 and <code>p - 1</code> divides it (going up to <code>d * d &lt;= p</code> is enough);</li>
<li><b>convert and print</b> numbers with <code>write</code> only: your own <code>atoi</code> and <code>put_nbr</code>.</li></ol>
<p><code>n = 7</code>: 2 + 3 + 5 + 7 = 17.</p>`],
    ['The tricky cases', h`<ul>
<li><code>argc</code> other than 2 → <code>0</code> and <code>\n</code> (not just <code>\n</code>!).</li>
<li>A number that is not positive (<code>0</code>, <code>-5</code>) → <code>0</code>.</li>
<li><b>1 is not prime:</b> <code>n = 1</code> → 0.</li>
<li>Only <code>write</code> and <code>exit</code> are allowed: no library <code>atoi</code> or <code>printf</code>.</li></ul>`],
    ['Step by step', h`<pre>int is_prime(int p)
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
<p><code>put_nbr</code> is the same as in fizzbuzz. Your <code>ft_atoi</code> can be simple: digits only (if there is a <code>-</code>, the number is not positive).</p>`],
    ['Put it together and test', h`<pre>sum = 0;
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
    ['The idea', h`<p>Like epur_str, but the words are separated by <b>three spaces</b>. Print the separator before each word except the first, so nothing is left over at the end.</p>
<pre>" this   time it "  →  "this   time   it"</pre>`],
    ['The tricky cases', h`<ul>
<li>Blanks at the start and the end disappear.</li>
<li>Several blanks in a row count as a single separator.</li>
<li>No words, or <code>argc</code> other than 2 → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>first = 1;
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
    ['The idea', h`<p>Like <code>ft_atoi</code>, but in base <code>str_base</code> (2 to 16): instead of <code>res * 10</code> you do <code>res * base</code>, and each character has a value:</p>
<table class="walk"><tr><th>character</th><th>value</th></tr><tr><td>'0' … '9'</td><td>c - '0'</td></tr><tr><td>'a' … 'f'</td><td>c - 'a' + 10</td></tr><tr><td>'A' … 'F'</td><td>c - 'A' + 10</td></tr></table>
<p><code>"ff"</code> in base 16: 15·16 + 15 = 255.</p>`],
    ['The tricky cases', h`<ul>
<li><b>The value must be smaller than the base:</b> in base 4, <code>'5'</code> is not a digit and the conversion stops there.</li>
<li><b>The <code>-</code> only counts at the start</b> (<code>"-ff"</code> → -255).</li>
<li>Upper and lower case are worth the same.</li>
<li>Stop at the first invalid character.</li></ul>`],
    ['Step by step', h`<pre>int digit(char c)
{
    if (c &gt;= '0' &amp;&amp; c &lt;= '9')
        return (c - '0');
    if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
        return (c - 'a' + 10);
    if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
        return (c - 'A' + 10);
    return (-1);
}</pre>
<p>With that, the main loop is:</p>
<pre>while ((d = digit(str[i])) &gt;= 0 &amp;&amp; d &lt; str_base)
{
    res = res * str_base + d;
    i++;
}</pre>`],
    ['Put it together and test', h`<pre>int ft_atoi_base(const char *str, int str_base)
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
    /* the loop from the previous step */
    return (res * sign);
}</pre>
<pre>gcc -Wall -Wextra -Werror ft_atoi_base.c main.c
./a.out 12fdb3 16     →  1244595
./a.out -101 2        →  -5</pre>`],
  ],
  ft_list_size: [
    ['The idea', h`<p>A linked list is a chain of elements: each has <code>data</code> and a <code>next</code> pointer to the following one. The last one has <code>next == NULL</code>.</p>
<pre>begin → [a|•] → [b|•] → [c|NULL]</pre>
<p>To count: a pointer starts at <code>begin_list</code> and moves with <code>cur = cur-&gt;next</code> until it is <code>NULL</code>, counting the steps.</p>`],
    ['The tricky cases', h`<ul>
<li><b>Empty list</b> (<code>begin_list == NULL</code>) → 0. The <code>while (cur)</code> loop handles that on its own.</li>
<li>You also turn in <code>ft_list.h</code> with the structure from the subject (on this site it is already in the folder).</li>
<li>Do not change the list: just walk it.</li></ul>`],
    ['Put it together and test', h`<pre>#include "ft_list.h"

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
<div class="box tip">You can move <code>begin_list</code> itself: it is a local copy of the pointer, the caller does not lose the list.</div>
<pre>gcc -Wall -Wextra -Werror ft_list_size.c main.c
./a.out a b c     →  3</pre>`],
  ],
  ft_rrange: [
    ['The idea', h`<p>Like <code>ft_range</code>, but the array starts at <code>end</code> and goes to <code>start</code>.</p>
<p><code>(1, 3)</code> → <code>3 2 1</code>; <code>(0, -3)</code> → <code>-3 -2 -1 0</code>.</p>
<p>Size: <code>|end - start| + 1</code>. Direction: from <code>end</code> towards <code>start</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><code>(0, 0)</code> → one element.</li>
<li>If <code>end &gt; start</code> you go down; if <code>end &lt; start</code> you go up.</li>
<li>Check <code>malloc</code>.</li></ul>`],
    ['Put it together and test', h`<pre>int *ft_rrange(int start, int end)
{
    int *tab;
    int n;
    int step;
    int i;

    n = (end &gt;= start ? end - start : start - end) + 1;
    step = (end &gt;= start ? -1 : 1);       /* from end towards start */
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
    ['The idea', h`<p><code>s1</code> is "hidden" in <code>s2</code> if you find the characters of <code>s1</code> in <code>s2</code>, in the same order, possibly with others in between. It is the same algorithm as wdmatch:</p>
<pre>i = 0; j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}</pre>
<p>If <code>s1[i]</code> reached <code>'\0'</code>, print <code>1</code>; otherwise <code>0</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>The empty string</b> is hidden in any string → <code>1</code>.</li>
<li>Order matters: <code>"abc"</code> in <code>"btarc"</code> → <code>0</code>.</li>
<li><code>argc</code> other than 3 → only <code>\n</code> (no 0 or 1).</li></ul>`],
    ['Put it together and test', h`<pre>if (argc == 3)
{
    /* the loop above */
    write(1, s1[i] ? "0" : "1", 1);
}
write(1, "\n", 1);</pre>
<pre>gcc -Wall -Wextra -Werror hidenp.c
./a.out "abc" "2altrb53c.sse" | cat -e     →  1$
./a.out "abc" "btarc" | cat -e             →  0$</pre>`],
  ],
  lcm: [
    ['The idea', h`<p>The lowest common multiple (LCM) is the smallest number that is a multiple of both. The safest way:</p>
<ol><li>compute the GCD with Euclid (see pgcd);</li><li>LCM = <code>a / gcd * b</code>.</li></ol>
<p><code>lcm(4, 6)</code>: GCD = 2, LCM = 4 / 2 · 6 = 12.</p>`],
    ['The tricky cases', h`<ul>
<li><b>If either is 0</b>, the result is 0 (and you avoid dividing by zero).</li>
<li><b>Divide before multiplying</b> (<code>a / gcd * b</code>): <code>a * b</code> first can go past the <code>unsigned int</code> limit.</li>
<li>Coprime numbers: LCM = <code>a * b</code> (3 and 5 → 15).</li></ul>`],
    ['Put it together and test', h`<pre>unsigned int lcm(unsigned int a, unsigned int b)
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
    ['The idea', h`<p>Print how many arguments the program got. That number is <code>argc - 1</code> (<code>argc</code> also counts the program name).</p>
<p>The only difficulty is printing a number with <code>write</code> only: use the recursive <code>put_nbr</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>No arguments → <code>0</code> and <code>\n</code>.</li>
<li>Empty arguments (<code>""</code>) count too.</li>
<li>More than 9 arguments: the number has two digits. If you only print <code>argc - 1 + '0'</code>, it fails from 10 on.</li></ul>`],
    ['Put it together and test', h`<pre>void put_nbr(int n)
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
<div class="box tip"><code>(void)argv;</code> avoids the "unused parameter" error with <code>-Werror</code>.</div>
<pre>gcc -Wall -Wextra -Werror paramsum.c
./a.out 1 2 3 5 7 24     →  6</pre>`],
  ],
  print_hex: [
    ['The idea', h`<p>Convert a decimal number (given as text) to lowercase hexadecimal. Two pieces:</p>
<ol><li>your own <code>atoi</code> (you only have <code>write</code>);</li><li>a recursive <code>put_hex</code>, like <code>put_nbr</code> but in base 16 with the digits taken from <code>"0123456789abcdef"</code>.</li></ol>
<p>255 → 255 / 16 = 15 (<code>f</code>), remainder 15 (<code>f</code>) → <code>ff</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>0 → <code>0</code>.</li>
<li><code>argc</code> other than 2 → only <code>\n</code>.</li>
<li>Big numbers (up to 2147483647): an <code>unsigned int</code> or a positive <code>int</code> handles them fine.</li></ul>`],
    ['Put it together and test', h`<pre>void put_hex(unsigned int n)
{
    if (n &gt;= 16)
        put_hex(n / 16);
    write(1, &amp;"0123456789abcdef"[n % 16], 1);
}</pre>
<div class="box tip"><code>"0123456789abcdef"[n % 16]</code> is the character at position <code>n % 16</code> of that string: a conversion table in a single expression.</div>
<pre>gcc -Wall -Wextra -Werror print_hex.c
./a.out 5156454 | cat -e     →  4eae66$</pre>`],
  ],
  rstr_capitalizer: [
    ['The idea', h`<p>For each argument: everything in lowercase, except the <b>last letter of each word</b>, which becomes uppercase.</p>
<p>How do you know it is the last? A character ends a word if the <b>next</b> one is a space, a tab or <code>'\0'</code>.</p>
<pre>"a FiRSt LiTTlE TESt"  →  "A firsT littlE tesT"</pre>`],
    ['The tricky cases', h`<ul>
<li><b>Several arguments:</b> each one on its own line.</li>
<li>No arguments → only <code>\n</code>.</li>
<li>A one-letter word becomes uppercase (it is its own last letter).</li>
<li>Only letters change: <code>1239809147801</code> stays the same.</li></ul>`],
    ['Step by step', h`<pre>void rcap(char *s)
{
    int  i;
    char c;

    i = 0;
    while (s[i])
    {
        c = s[i];
        if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
            c += 32;                              /* all lowercase */
        if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
            &amp;&amp; (s[i + 1] == ' ' || s[i + 1] == '\t' || !s[i + 1]))
            c -= 32;                              /* end of word */
        write(1, &amp;c, 1);
        i++;
    }
    write(1, "\n", 1);
}</pre>`],
    ['Put it together and test', h`<pre>if (argc == 1)
    write(1, "\n", 1);
i = 1;
while (i &lt; argc)
    rcap(argv[i++]);</pre>
<pre>gcc -Wall -Wextra -Werror rstr_capitalizer.c
./a.out "a FiRSt LiTTlE TESt" | cat -e     →  A firsT littlE tesT$</pre>`],
  ],
  str_capitalizer: [
    ['The idea', h`<p>For each argument: everything in lowercase, except the <b>first letter of each word</b>, which becomes uppercase.</p>
<p>A character starts a word if it is the first of the string or if the <b>previous</b> one is a space or a tab.</p>
<pre>"a FiRSt LiTTlE TESt"  →  "A First Little Test"</pre>`],
    ['The tricky cases', h`<ul>
<li>Several arguments: one per line. No arguments → only <code>\n</code>.</li>
<li><b>If a word does not start with a letter</b>, nothing in that word becomes uppercase: <code>"__SecONd"</code> → <code>"__second"</code>.</li>
<li>Numbers stay the same.</li></ul>`],
    ['Step by step', h`<pre>void cap(char *s)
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
<div class="box trap"><b>Trap:</b> test <code>i == 0</code> before reading <code>s[i - 1]</code>, otherwise you read outside the string.</div>`],
    ['Put it together and test', h`<pre>if (argc == 1)
    write(1, "\n", 1);
i = 1;
while (i &lt; argc)
    cap(argv[i++]);</pre>
<pre>gcc -Wall -Wextra -Werror str_capitalizer.c
./a.out "a FiRSt LiTTlE TESt" | cat -e     →  A First Little Test$</pre>`],
  ],
  tab_mult: [
    ['The idea', h`<p>The multiplication table of the given number, from 1 to 9, one line per multiplication, in this exact format:</p>
<pre>1 x 9 = 9
2 x 9 = 18
...
9 x 9 = 81</pre>
<p>You only have <code>write</code>: you need your own <code>atoi</code> and <code>put_nbr</code>.</p>`],
    ['The tricky cases', h`<ul>
<li><b>The format:</b> one space on each side of the <code>x</code> and the <code>=</code>. Use <code>write(1, " x ", 3)</code> and <code>write(1, " = ", 3)</code>.</li>
<li><b>Go up to 9, inclusive</b> (<code>i &lt;= 9</code>).</li>
<li>No arguments → only <code>\n</code>.</li>
<li>The number times 9 fits in an <code>int</code> (the subject promises it).</li></ul>`],
    ['Put it together and test', h`<pre>if (argc != 2)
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
./a.out 19     (check the last line: 9 x 19 = 171)</pre>`],
  ],
  ft_itoa: [
    ['The idea', h`<p>The opposite of <code>atoi</code>: turn an <code>int</code> into a new string (with <code>malloc</code>).</p>
<ol><li><b>Count the characters:</b> how many digits, plus 1 for the <code>-</code> if it is negative.</li>
<li><b>Allocate</b> <code>len + 1</code> bytes (the +1 is the <code>'\0'</code>).</li>
<li><b>Fill it from the end to the start:</b> <code>n % 10</code> gives the last digit, <code>n / 10</code> removes it.</li></ol>
<p>Example with <code>-42</code> (<code>len</code> = 3):</p>
<table class="walk"><tr><th>n (no sign)</th><th>writes</th></tr><tr><td>—</td><td>s[3] = '\0'</td></tr><tr><td>42</td><td>s[2] = '2'</td></tr><tr><td>4</td><td>s[1] = '4'</td></tr><tr><td>0</td><td>s[0] = '-'</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>0:</b> has 1 digit. A <code>while (n)</code> loop counts 0 digits and returns an empty string.</li>
<li><b>INT_MIN</b> (-2147483648): <code>-n</code> does not fit in an <code>int</code>. Copy it into a <code>long</code> before flipping the sign.</li>
<li>Forgetting the <code>'\0'</code> or the +1 in <code>malloc</code> (the grademe here catches both).</li></ul>`],
    ['Step by step', h`<pre>char *ft_itoa(int nbr)
{
    long n;
    int  len;
    char *s;

    n = nbr;
    len = (n &lt;= 0);              /* 1 for the '-' or for the "0" */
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
    /* fill it, see the next step */
}</pre>`],
    ['Put it together and test', h`<pre>    while (len &gt; 0)
    {
        s[--len] = n % 10 + '0';
        n /= 10;
    }
    if (nbr &lt; 0)
        s[0] = '-';
    return (s);</pre>
<div class="box tip">For 0, the loop writes <code>'0'</code> at position 0, because <code>len</code> started at 1.</div>
<pre>gcc -Wall -Wextra -Werror ft_itoa.c main.c
./a.out -2147483648     →  -2147483648
./a.out 0               →  0</pre>`],
  ],
  ft_split: [
    ['The idea', h`<p>Split a string into words and return an array of strings, terminated by <code>NULL</code>:</p>
<pre>"  hello   world "  →  { "hello", "world", NULL }</pre>
<p>Three phases:</p>
<ol><li>count the words, to know the size of the array (+1 for the <code>NULL</code>);</li><li>for each word, allocate <code>len + 1</code> and copy it;</li><li>put <code>NULL</code> at the end.</li></ol>`],
    ['The tricky cases', h`<ul>
<li>The separators are space, tab <b>and</b> <code>\n</code>.</li>
<li>Separators at the start, at the end and repeated do not create empty words.</li>
<li>An empty string or only spaces → an array with only <code>NULL</code> (you allocate 1 pointer).</li>
<li>Each word needs its own <code>'\0'</code>.</li></ul>`],
    ['Count and copy', h`<pre>int is_sep(char c)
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
<p>To copy a word: remember where it starts, move to its end, and copy <code>end - start</code> characters into a new block of <code>end - start + 1</code> bytes.</p>`],
    ['Put it together and test', h`<pre>tab = malloc(sizeof(char *) * (count_words(str) + 1));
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
    /* copy from start to str, and add '\0' */
    i++;
}
tab[i] = NULL;
return (tab);</pre>
<pre>gcc -Wall -Wextra -Werror ft_split.c main.c
./a.out "  many   spaces  "
→  [many]
   [spaces]
   NULL</pre>`],
  ],
  rev_wstr: [
    ['The idea', h`<p>Print the words in reverse order: <code>"You hate people!"</code> → <code>"people! hate You"</code>.</p>
<p>Start at the end of the string and repeat:</p>
<ol><li>go back to the start of the word (to a space or the start of the string);</li><li>print the word;</li><li>if there are more words before it, print a space.</li></ol>`],
    ['The tricky cases', h`<ul>
<li>The subject guarantees it: no extra spaces, words separated by a single space.</li>
<li><b>A single word</b> → unchanged. Do not print a space before or after it.</li>
<li><code>argc</code> other than 2 → only <code>\n</code>.</li></ul>`],
    ['Step by step', h`<pre>end = ft_strlen(s);              /* one past the last word */
while (end &gt; 0)
{
    start = end;
    while (start &gt; 0 &amp;&amp; s[start - 1] != ' ')
        start--;                     /* start of the word */
    write(1, &amp;s[start], end - start);
    if (start &gt; 0)
        write(1, " ", 1);
    end = start - 1;                 /* skip the space */
}</pre>`],
    ['Put it together and test', h`<pre>gcc -Wall -Wextra -Werror rev_wstr.c
./a.out "You hate people! But I love gatherings. Isn't it ironic?" | cat -e
→  ironic? it Isn't gatherings. love I But people! hate You$
./a.out "abcdefghijklm"     →  abcdefghijklm</pre>`],
  ],
  flood_fill: [
    ['The idea', h`<p>The "paint bucket" from drawing programs: starting at <code>begin</code>, you paint with <code>'F'</code> every connected cell (up, down, left, right) that has the <b>same character</b> as the starting cell.</p>
<p>The natural way is recursion: paint this cell and call the function for its 4 neighbours.</p>
<pre>tab[y][x]     /* careful: the row (y) first, then the column (x) */</pre>`],
    ['The tricky cases', h`<ul>
<li><b>Out of bounds:</b> before reading, check <code>0 &lt;= x &lt; size.x</code> and <code>0 &lt;= y &lt; size.y</code>.</li>
<li><b>Save the original character</b> before painting. If you compare with the cell after painting it, the recursion never stops… or stops too early.</li>
<li><b>No diagonals</b>: only 4 neighbours.</li>
<li>If the starting character is already <code>'F'</code>, there is nothing to do (and you avoid infinite recursion).</li></ul>`],
    ['Step by step', h`<pre>void fill(char **tab, t_point size, int x, int y, char target)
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
    ['Put it together and test', h`<pre>void flood_fill(char **tab, t_point size, t_point begin)
{
    char target;

    target = tab[begin.y][begin.x];
    if (target == 'F')
        return;
    fill(tab, size, begin.x, begin.y, target);
}</pre>
<p>The <code>main.c</code> takes <code>x y</code> and then the rows of the table:</p>
<pre>gcc -Wall -Wextra -Werror flood_fill.c main.c
./a.out 0 0 aaaa abba aaaa
→  FFFF
   FbbF
   FFFF</pre>`],
  ],
  fprime: [
    ['The idea', h`<p>Break a number into prime factors, in increasing order, separated by <code>*</code>. Start dividing by 2: while it divides, print the 2 and divide; then try 3, 4, 5… 4 never divides (you already removed every 2), so only primes come out.</p>
<table class="walk"><tr><th>n</th><th>divisor</th><th>prints</th></tr><tr><td>42</td><td>2</td><td>2</td></tr><tr><td>21</td><td>3</td><td>*3</td></tr><tr><td>7</td><td>7</td><td>*7</td></tr><tr><td>1</td><td colspan="2">done</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>1</b> → print <code>1</code>.</li>
<li><b>Big primes</b> (<code>9539</code>, <code>804577</code>): the divisor goes all the way up to the number. It stays fast if you stop when <code>d * d &gt; n</code>: whatever is left (&gt; 1) is prime.</li>
<li>The <code>*</code> goes <b>between</b> factors, not before the first nor at the end.</li>
<li><code>argc</code> other than 2 → only <code>\n</code>.</li></ul>`],
    ['Put it together and test', h`<pre>n = atoi(argv[1]);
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
    ['The idea', h`<p>Walk the list and call the function <code>f</code> with the <code>data</code> of each element, in order.</p>
<p><code>void (*f)(void *)</code> is a <b>function pointer</b>: <code>f</code> holds the address of a function that takes a <code>void *</code>. You call it like a normal function: <code>(*f)(cur-&gt;data)</code> or just <code>f(cur-&gt;data)</code>.</p>`],
    ['The tricky cases', h`<ul>
<li>Empty list (<code>NULL</code>): you never call <code>f</code>.</li>
<li>You pass <code>cur-&gt;data</code>, not the element (<code>cur</code>).</li>
<li>You also turn in <code>ft_list.h</code> with the structure from the subject.</li></ul>`],
    ['Put it together and test', h`<pre>#include "ft_list.h"

void ft_list_foreach(t_list *begin_list, void (*f)(void *))
{
    while (begin_list)
    {
        (*f)(begin_list-&gt;data);
        begin_list = begin_list-&gt;next;
    }
}</pre>
<p>The <code>main.c</code> passes a function that prints <code>[data]</code>:</p>
<pre>gcc -Wall -Wextra -Werror ft_list_foreach.c main.c
./a.out a b c
→  [a]
   [b]
   [c]
   fim</pre>`],
  ],
  ft_list_remove_if: [
    ['The idea', h`<p>Remove from the list every element whose <code>data</code> is "equal" to <code>data_ref</code>, according to <code>cmp</code> (which returns 0 when they are equal). Removing an element means:</p>
<ol><li>making the previous one point to the next one;</li><li>calling <code>free</code> on the element.</li></ol>
<p>The first element has no previous one: what points to it is <code>*begin_list</code>. That is why you get a <code>t_list **</code>.</p>`],
    ['Pointer to the pointer', h`<p>The trick that avoids handling the first element separately: a <code>cur</code> of type <code>t_list **</code> that points to "the pointer that leads to the current element" (first <code>begin_list</code>, then the previous element's <code>next</code>).</p>
<pre>t_list **cur;
t_list *tmp;

cur = begin_list;
while (*cur)
{
    if ((*cmp)((*cur)-&gt;data, data_ref) == 0)
    {
        tmp = *cur;
        *cur = tmp-&gt;next;      /* skip the element */
        free(tmp);
    }
    else
        cur = &amp;(*cur)-&gt;next;
}</pre>`],
    ['The tricky cases', h`<ul>
<li><b>After removing, do not move on:</b> the new <code>*cur</code> may also need removing (equal elements in a row).</li>
<li><b>Do not read the element after <code>free</code></b>: save the <code>next</code> first.</li>
<li>Removing the first, the last, all of them or none: the loop above handles every case without special cases.</li>
<li>Do not <code>free</code> the <code>data</code>, only the element.</li></ul>`],
    ['Test', h`<p>In <code>main.c</code> the 1st argument is the <code>data_ref</code> and the others are the list:</p>
<pre>gcc -Wall -Wextra -Werror ft_list_remove_if.c main.c
./a.out b a b c     →  [a][c] NULL
./a.out a a a       →  NULL</pre>`],
  ],
  options: [
    ['The idea', h`<p>Each letter from <code>a</code> to <code>z</code> is a bit of an <code>int</code>: <code>a</code> is bit 0, <code>b</code> bit 1, … <code>z</code> bit 25. For each argument that starts with <code>-</code>, turn on the bit of each letter:</p>
<pre>opts |= 1 &lt;&lt; (c - 'a');</pre>
<p>At the end, print the 32 bits, from 31 down to 0, in 4 groups of 8 separated by a space.</p>
<pre>./options -abc -ijk  →  00000000 00000000 00000111 00000111</pre>`],
    ['The tricky cases', h`<ul>
<li><b>No arguments</b> → <code>options: abcdefghijklmnopqrstuvwxyz</code>.</li>
<li><b>An <code>h</code></b> in any option → the same usage message, and nothing else.</li>
<li><b>A character that is not a lowercase letter</b> in an option → <code>Invalid Option</code>.</li>
<li>You read the options in order: whatever comes first (an <code>h</code> or an invalid character) decides.</li>
<li>Arguments that do not start with <code>-</code> are ignored.</li></ul>`],
    ['Step by step', h`<pre>i = 1;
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
<p>(with <code>#define USAGE "options: abcdefghijklmnopqrstuvwxyz\n"</code>, which is 36 characters long)</p>`],
    ['Put it together and test', h`<pre>bit = 31;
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
    ['The idea', h`<p>Rotate the sentence one word to the left: the first word moves to the end.</p>
<pre>"Que la      lumiere soit"  →  "la lumiere soit Que"</pre>
<ol><li>find the first word (where it starts and where it ends);</li><li>print the other words, separated by a single space;</li><li>if you printed any, a space; then the first word.</li></ol>`],
    ['The tricky cases', h`<ul>
<li>Extra blanks at the start, in the middle and at the end disappear; words are separated by <b>one</b> space.</li>
<li><b>A single word</b> (<code>"abc   "</code>) → <code>abc</code>, with no space.</li>
<li><b>Several arguments:</b> only the first one counts (<code>"first" "2"</code> → <code>first</code>).</li>
<li>No arguments → only <code>\n</code>.</li></ul>`],
    ['Step by step', h`<p>Reuse the epur_str loop in a function that prints the words from an index on and says whether it printed any:</p>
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
    ['Put it together and test', h`<pre>start = 0;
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
    ['The idea', h`<p>Sort an array of integers in increasing order, in place. The simplest to write without mistakes is <b>bubble sort</b>: walk the array and, whenever two neighbours are out of order, swap them. Repeat until a pass makes no swaps.</p>
<table class="walk"><tr><th>pass</th><th>tab</th></tr><tr><td>start</td><td>3 1 2</td></tr><tr><td>1</td><td>1 2 3</td></tr><tr><td>2 (no swaps)</td><td>1 2 3 ✓</td></tr></table>`],
    ['The tricky cases', h`<ul>
<li><b>Duplicates stay</b> (<code>2 1 2</code> → <code>1 2 2</code>). Only swap with <code>&gt;</code>, never with <code>&gt;=</code> (with <code>&gt;=</code> the loop never stops).</li>
<li><b>Negative numbers</b> and the <code>int</code> limits.</li>
<li><code>size</code> 0 or 1: nothing to do. Watch out for <code>size - 1</code> when <code>size</code> is <code>unsigned</code> and is 0: it gives a huge number.</li></ul>`],
    ['Put it together and test', h`<pre>void sort_int_tab(int *tab, unsigned int size)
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
<div class="box tip">Starting at <code>i = 1</code> and comparing <code>tab[i - 1]</code> with <code>tab[i]</code> avoids the <code>size - 1</code> problem when <code>size == 0</code>.</div>
<pre>gcc -Wall -Wextra -Werror sort_int_tab.c main.c
./a.out 5 -1 3 -1     →  -1 -1 3 5 |</pre>`],
  ],
  sort_list: [
    ['The idea', h`<p>Sort a linked list using <code>cmp(a, b)</code>, which returns non-zero if <code>a</code> and <code>b</code> are in the right order. The simplest way: a bubble sort that swaps the <b>values</b> (<code>data</code>), not the elements. That way you never touch a <code>next</code>.</p>
<p>Walk the list; if <code>cmp(cur-&gt;data, cur-&gt;next-&gt;data)</code> gives 0, they are out of order: swap the <code>data</code> and go back to the start.</p>`],
    ['The tricky cases', h`<ul>
<li><code>list.h</code> is given, and here <code>data</code> is an <code>int</code>. Include it with <code>#include "list.h"</code> but do not turn it in.</li>
<li><b>The order comes from <code>cmp</code></b>: the same code sorts up or down, depending on the function it gets.</li>
<li>Duplicates stay: with <code>a &lt;= b</code>, two equal values are already "in the right order".</li>
<li>Return the start of the list (the same <code>lst</code>, because no element moved).</li></ul>`],
    ['Put it together and test', h`<pre>#include "list.h"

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
            cur = lst;            /* start over */
        }
        else
            cur = cur-&gt;next;
    }
    return (lst);
}</pre>
<p>In <code>main.c</code>, the 1st argument is <code>asc</code> or <code>desc</code>:</p>
<pre>gcc -Wall -Wextra -Werror sort_list.c main.c
./a.out asc 3 1 2      →  1 -&gt; 2 -&gt; 3 -&gt; NULL
./a.out desc 1 5 3     →  5 -&gt; 3 -&gt; 1 -&gt; NULL</pre>`],
  ],
};
