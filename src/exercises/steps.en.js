// English version of the "learn step by step" steps: id -> [[title, body], ...].
// Same order and number of steps as the Portuguese ones in level1-4.js (checked by tools/check-tests.mjs).
const h = String.raw;

export default {
  first_word: [
    ['Understand the problem', h`<p>Input: <code>argv[1]</code>. Output: the first word + <code>\n</code>.</p>
<p>Special cases: no arguments, more than one argument, an empty string, a string with only spaces.</p>`],
    ['Check the arguments', h`<p>We only do the work if <code>argc == 2</code> (the program name + 1 argument). In every case, the final <code>\n</code> is always written.</p>
<pre>if (argc == 2)
{
    /* ... */
}
write(1, "\n", 1);</pre>`],
    ['Skip the leading spaces', h`<p>Use an index <code>i</code> and move forward while the character is a space or a tab.</p>
<pre>while (argv[1][i] == ' ' || argv[1][i] == '\t')
    i++;</pre>`],
    ['Write the word', h`<p>Now write one character at a time until you find a space, a tab, or the end of the string (<code>'\0'</code>).</p>
<pre>while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\t')
{
    write(1, &amp;argv[1][i], 1);
    i++;
}</pre>
<p><b>Common mistake:</b> forgetting the <code>argv[1][i]</code> condition and reading past the end of the string.</p>`],
    ['Test', h`<p>In the terminal:</p>
<pre>gcc -Wall -Wextra -Werror first_word.c
./a.out "  hello world" | cat -e
grademe</pre>`],
  ],
  fizzbuzz: [
    ['Understand the problem', h`<p>A loop from 1 to 100. For each number you decide what to write. You may only use <code>write</code>, so there is no <code>printf</code>.</p>`],
    ['The order of the conditions', h`<p>Test the <b>3 and 5</b> case first (<code>i % 15 == 0</code>). If you test 3 first, 15 would only print <code>fizz</code>.</p>`],
    ['Write a number with write', h`<p>You need a recursive function that writes the digits from the most significant to the least significant:</p>
<pre>void put_nbr(int n)
{
    char c;

    if (n &gt;= 10)
        put_nbr(n / 10);
    c = n % 10 + '0';
    write(1, &amp;c, 1);
}</pre>`],
    ['Put it all together', h`<pre>i = 1;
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
}</pre>`],
  ],
  ft_strlen: [
    ['Understand the problem', h`<p>A C string ends with <code>'\0'</code>. Its length is the number of characters before it.</p>`],
    ['Count with an index', h`<pre>int i;

i = 0;
while (str[i] != '\0')
    i++;
return (i);</pre>
<p>When the loop stops, <code>i</code> is exactly the number of characters.</p>`],
    ['Test without a main', h`<p>The directory already has a test <code>main.c</code> (look at it with <code>cat main.c</code>). Compile both files together:</p>
<pre>gcc -Wall -Wextra -Werror ft_strlen.c main.c
./a.out "42 Lisboa"</pre>
<p><code>grademe</code> does the same automatically, with several tests.</p>`],
  ],
  ft_putstr: [
    ['Understand the problem', h`<p>You must write every character of <code>str</code> up to the <code>'\0'</code>. The function does not write a <code>\n</code>.</p>`],
    ['Walk through the string', h`<pre>int i;

i = 0;
while (str[i])
{
    write(1, &amp;str[i], 1);
    i++;
}</pre>
<p>You can also compute the length first and do a single <code>write(1, str, len)</code>.</p>`],
    ['Test', h`<pre>gcc -Wall -Wextra -Werror ft_putstr.c main.c
./a.out "hello" | cat -e</pre>`],
  ],
  ft_strcpy: [
    ['Understand the problem', h`<p>Copy one character at a time, <b>including</b> the final <code>'\0'</code>, and return the destination pointer.</p>`],
    ['Copy', h`<pre>int i;

i = 0;
while (s2[i])
{
    s1[i] = s2[i];
    i++;
}
s1[i] = '\0';
return (s1);</pre>
<p><b>Common mistake:</b> forgetting <code>s1[i] = '\0'</code>. The test fills the destination with <code>X</code> first, so it shows right away.</p>`],
  ],
  ft_swap: [
    ['Understand the pointers', h`<p><code>a</code> and <code>b</code> are addresses. <code>*a</code> is the value stored at that address. To change the caller's variables, you must write to <code>*a</code> and <code>*b</code>.</p>`],
    ['Use a temporary variable', h`<pre>int tmp;

tmp = *a;
*a = *b;
*b = tmp;</pre>
<p>Without <code>tmp</code>, the first value would be lost.</p>`],
  ],
  repeat_alpha: [
    ['Understand the problem', h`<p>For each character you decide <b>how many times</b> to write it: letters depend on their position in the alphabet, everything else is 1.</p>`],
    ['Work out the repetitions', h`<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    n = c - 'a' + 1;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    n = c - 'A' + 1;
else
    n = 1;</pre>`],
    ['Write', h`<pre>while (n-- &gt; 0)
    write(1, &amp;argv[1][i], 1);</pre>
<p>Don't forget the <code>\n</code> at the end, also when <code>argc != 2</code>.</p>`],
  ],
  rev_print: [
    ['Find the end', h`<pre>i = 0;
while (argv[1][i])
    i++;</pre>
<p>Now <code>i</code> points at the <code>'\0'</code>.</p>`],
    ['Walk backwards', h`<pre>while (i &gt; 0)
{
    i--;
    write(1, &amp;argv[1][i], 1);
}</pre>
<p><b>Common mistake:</b> writing <code>argv[1][i]</code> before <code>i--</code>, which writes the <code>'\0'</code>.</p>`],
  ],
  rot_13: [
    ['The idea', h`<p>The letter's position is <code>c - 'a'</code> (0 to 25). Add 13 and use <code>% 26</code> to wrap around.</p>`],
    ['In code', h`<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = (c - 'a' + 13) % 26 + 'a';
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = (c - 'A' + 13) % 26 + 'A';
write(1, &amp;c, 1);</pre>`],
  ],
  rotone: [
    ['The idea', h`<p>For almost every letter, <code>c + 1</code> is enough. The special cases are <code>z</code> and <code>Z</code>, which go back to the start.</p>`],
    ['In code', h`<pre>if (c == 'z' || c == 'Z')
    c -= 25;
else if ((c &gt;= 'a' &amp;&amp; c &lt; 'z') || (c &gt;= 'A' &amp;&amp; c &lt; 'Z'))
    c++;</pre>`],
  ],
  search_and_replace: [
    ['Check', h`<p>You must check <code>argc == 4</code> and that <code>argv[2]</code> and <code>argv[3]</code> are a single character:</p>
<pre>argv[2][0] &amp;&amp; !argv[2][1]</pre>`],
    ['Replace while writing', h`<pre>while (argv[1][i])
{
    if (argv[1][i] == argv[2][0])
        write(1, &amp;argv[3][0], 1);
    else
        write(1, &amp;argv[1][i], 1);
    i++;
}</pre>`],
  ],
  ulstr: [
    ['The ASCII table', h`<p>There is always a difference of 32 between <code>'a'</code> and <code>'A'</code>. To swap the case, add or subtract 32.</p>`],
    ['In code', h`<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c -= 32;
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c += 32;</pre>`],
  ],
  alpha_mirror: [
    ['The idea', h`<p>A letter's position is <code>c - 'a'</code> (0 to 25). The opposite letter is at position <code>25 - position</code>, that is <code>'z' - (c - 'a')</code>.</p>`],
    ['In code', h`<pre>if (c &gt;= 'a' &amp;&amp; c &lt;= 'z')
    c = 'z' - (c - 'a');
else if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c = 'Z' - (c - 'A');
write(1, &amp;c, 1);</pre>
<p>Check: <code>'d'</code> is position 3, so it becomes <code>'z' - 3</code> = <code>'w'</code>.</p>`],
  ],
  inter: [
    ['Understand the problem', h`<p>For each character of <code>s1</code>, write it if (1) it appears in <code>s2</code> and (2) it has not been written yet.</p>`],
    ['A "seen" table', h`<p>The simplest way is an array with one slot per possible character:</p>
<pre>int seen[256] = {0};</pre>
<p>First mark the characters of <code>s2</code> with <code>1</code>.</p>
<pre>while (s2[i])
    seen[(unsigned char)s2[i++]] = 1;</pre>`],
    ['Write each one once', h`<p>Then walk through <code>s1</code>. If <code>seen[c] == 1</code>, write it and change it to <code>2</code> so it is not written again.</p>
<pre>if (seen[c] == 1)
{
    write(1, &amp;s1[i], 1);
    seen[c] = 2;
}</pre>`],
  ],
  last_word: [
    ['Start from the end', h`<p>Go to the end of the string and walk backwards, skipping the trailing spaces and tabs.</p>`],
    ['Find the start of the word', h`<pre>i = len - 1;
while (i &gt;= 0 &amp;&amp; (s[i] == ' ' || s[i] == '\t'))
    i--;
end = i;
while (i &gt;= 0 &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
    i--;
/* the word goes from i + 1 to end */</pre>`],
    ['Write', h`<pre>write(1, &amp;s[i + 1], end - i);</pre>
<p>If the string only has spaces, <code>end</code> is <code>-1</code> and <code>end - i</code> is <code>0</code>: nothing is written.</p>`],
  ],
  ft_atoi: [
    ['Three phases', h`<ol><li>skip whitespace;</li><li>read a sign (at most one);</li><li>read digits.</li></ol>`],
    ['Whitespace and sign', h`<pre>while (*str == ' ' || (*str &gt;= '\t' &amp;&amp; *str &lt;= '\r'))
    str++;
sign = 1;
if (*str == '-' || *str == '+')
{
    if (*str == '-')
        sign = -1;
    str++;
}</pre>
<p><code>'\t'</code> to <code>'\r'</code> are codes 9 to 13: <code>\t \n \v \f \r</code>.</p>`],
    ['Digits', h`<pre>result = 0;
while (*str &gt;= '0' &amp;&amp; *str &lt;= '9')
{
    result = result * 10 + (*str - '0');
    str++;
}
return (result * sign);</pre>
<p>Each new digit "pushes" the previous ones one place to the left (× 10).</p>`],
  ],
  camel_to_snake: [
    ['The idea', h`<p>You don't need <code>malloc</code>: you can write as you read. Each uppercase letter becomes two things: a <code>_</code> and the letter in lowercase.</p>`],
    ['In code', h`<pre>while (s[i])
{
    if (s[i] &gt;= 'A' &amp;&amp; s[i] &lt;= 'Z')
    {
        c = s[i] + 32;
        write(1, "_", 1);
        write(1, &amp;c, 1);
    }
    else
        write(1, &amp;s[i], 1);
    i++;
}</pre>
<p>In ASCII, the lowercase letter is always 32 places after the uppercase one.</p>`],
  ],
  do_op: [
    ['Convert and pick the operation', h`<p><code>atoi</code> converts the numbers; the operator is the first character of <code>argv[2]</code>.</p>
<pre>a = atoi(argv[1]);
b = atoi(argv[3]);
op = argv[2][0];</pre>`],
    ['Compute and print', h`<pre>if (op == '+')
    printf("%d", a + b);
else if (op == '-')
    printf("%d", a - b);
else if (op == '*')
    printf("%d", a * b);
else if (op == '/')
    printf("%d", a / b);
else if (op == '%')
    printf("%d", a % b);
printf("\n");</pre>
<p>In C, integer division drops the decimal part: <code>-7 / 2</code> is <code>-3</code>, and <code>-7 % 3</code> is <code>-1</code>.</p>`],
  ],
  ft_strcmp: [
    ['Move on while they are equal', h`<pre>i = 0;
while (s1[i] &amp;&amp; s1[i] == s2[i])
    i++;</pre>
<p>The loop stops at the first difference, or when <code>s1</code> ends.</p>`],
    ['Return the difference', h`<pre>return ((unsigned char)s1[i] - (unsigned char)s2[i]);</pre>
<p>If the strings are equal, both are <code>'\0'</code> and the difference is 0. If one is a prefix of the other, the <code>'\0'</code> is compared with a letter.</p>`],
  ],
  ft_strcspn: [
    ['Two loops', h`<p>For each character of <code>s</code> (outer loop), check whether it appears in <code>reject</code> (inner loop). The first time it does, return the position.</p>`],
    ['In code', h`<pre>i = 0;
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
return (i);</pre>`],
  ],
  ft_strdup: [
    ['Measure and allocate', h`<pre>len = 0;
while (src[len])
    len++;
dup = malloc(len + 1);   /* +1 for the '\0' */
if (!dup)
    return (NULL);</pre>`],
    ['Copy', h`<pre>i = 0;
while (src[i])
{
    dup[i] = src[i];
    i++;
}
dup[i] = '\0';
return (dup);</pre>
<p><b>Common mistake:</b> allocating only <code>len</code> bytes and writing the <code>'\0'</code> outside the memory.</p>`],
  ],
  ft_strpbrk: [
    ['Like strcspn, but it returns a pointer', h`<p>For each character of <code>s1</code>, look for it in <code>s2</code>. When you find it, return the address of that character in <code>s1</code>.</p>`],
    ['In code', h`<pre>while (*s1)
{
    j = 0;
    while (s2[j])
    {
        if (*s1 == s2[j])
            return ((char *)s1);
        j++;
    }
    s1++;
}
return (NULL);</pre>
<p>The <code>(char *)</code> cast is needed because <code>s1</code> is a <code>const char *</code>.</p>`],
  ],
  ft_strrev: [
    ['Swap the ends', h`<p>Swap the first with the last, the second with the second to last, and so on, until you reach the middle.</p>`],
    ['In code', h`<pre>len = 0;
while (str[len])
    len++;
i = 0;
while (i &lt; len / 2)
{
    tmp = str[i];
    str[i] = str[len - 1 - i];
    str[len - 1 - i] = tmp;
    i++;
}
return (str);</pre>
<p>If you go up to <code>len</code> instead of <code>len / 2</code>, you swap everything twice and the string stays the same.</p>`],
  ],
  ft_strspn: [
    ['The idea', h`<p>Move forward in <code>s</code> while the current character is in <code>accept</code>. At the first one that is not, stop and return the position.</p>`],
    ['In code', h`<pre>i = 0;
while (s[i])
{
    j = 0;
    while (accept[j] &amp;&amp; accept[j] != s[i])
        j++;
    if (!accept[j])        /* not found */
        return (i);
    i++;
}
return (i);</pre>`],
  ],
  is_power_of_2: [
    ['Divide by 2', h`<p>A power of 2 can be divided by 2 until it reaches 1 without ever leaving a remainder.</p>
<pre>if (n == 0)
    return (0);
while (n % 2 == 0)
    n /= 2;
return (n == 1);</pre>`],
    ['The bit trick (optional)', h`<p>A power of 2 has exactly one bit set (e.g. 8 = <code>1000</code>). Subtracting 1 flips that bit and all the ones below it (7 = <code>0111</code>), so <code>n &amp; (n - 1)</code> is 0.</p>
<pre>return (n != 0 &amp;&amp; (n &amp; (n - 1)) == 0);</pre>`],
  ],
  max: [
    ['Start with the first one', h`<p>Don't start with <code>max = 0</code>: if all the numbers are negative, the result would be wrong. Start with the first element (after checking that <code>len</code> is not 0).</p>`],
    ['In code', h`<pre>if (len == 0)
    return (0);
result = tab[0];
i = 1;
while (i &lt; len)
{
    if (tab[i] &gt; result)
        result = tab[i];
    i++;
}
return (result);</pre>`],
  ],
  print_bits: [
    ['Read one bit', h`<p><code>(octet &gt;&gt; i) &amp; 1</code> gives the bit at position <code>i</code> (0 is the rightmost one). To show them from the highest bit to the lowest, start at <code>i = 7</code>.</p>`],
    ['In code', h`<pre>i = 7;
while (i &gt;= 0)
{
    c = ((octet &gt;&gt; i) &amp; 1) + '0';
    write(1, &amp;c, 1);
    i--;
}</pre>
<p>Don't write a <code>\n</code>: the subject asks for none.</p>`],
  ],
  reverse_bits: [
    ['The idea', h`<p>Take the bits of <code>octet</code> off the right, one by one, and push them into the result from the right. The first bit you take ends up in the highest position.</p>`],
    ['In code', h`<pre>result = 0;
i = 0;
while (i &lt; 8)
{
    result = (result &lt;&lt; 1) | (octet &amp; 1);
    octet = octet &gt;&gt; 1;
    i++;
}
return (result);</pre>
<p>It must be exactly 8 rounds, even if <code>octet</code> is already 0.</p>`],
  ],
  snake_to_camel: [
    ['The idea', h`<p>Walk through the string. When you find a <code>_</code>, don't write it: move to the next letter and write it in uppercase.</p>`],
    ['In code', h`<pre>while (s[i])
{
    if (s[i] == '_')
    {
        i++;
        c = s[i] - 32;     /* lowercase -&gt; uppercase */
        write(1, &amp;c, 1);
    }
    else
        write(1, &amp;s[i], 1);
    i++;
}</pre>`],
  ],
  swap_bits: [
    ['Shift the halves', h`<p><code>octet &gt;&gt; 4</code> brings the top half down. <code>octet &lt;&lt; 4</code> takes the bottom half up (whatever goes past 8 bits is lost, because the result is an <code>unsigned char</code>).</p>`],
    ['Combine them', h`<pre>return ((octet &gt;&gt; 4) | (octet &lt;&lt; 4));</pre>
<p>The <code>|</code> joins the two halves, which don't overlap.</p>`],
  ],
  union: [
    ['A "written" table', h`<p>As in <code>inter</code>, use an array with one slot per character. Here you only need to know whether you have already written it.</p>
<pre>int seen[256] = {0};</pre>`],
    ['Walk through both strings', h`<pre>/* do this for argv[1] and then for argv[2] */
while (s[i])
{
    if (!seen[(unsigned char)s[i]])
    {
        seen[(unsigned char)s[i]] = 1;
        write(1, &amp;s[i], 1);
    }
    i++;
}</pre>`],
  ],
  wdmatch: [
    ['Two indexes', h`<p>Use <code>i</code> for the 1st string and <code>j</code> for the 2nd. Always move <code>j</code> forward; only move <code>i</code> when the characters match.</p>`],
    ['In code', h`<pre>i = 0;
j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}
if (s1[i] == '\0')     /* found them all */
    /* write s1 */;
write(1, "\n", 1);</pre>`],
  ],
  epur_str: [
    ['The idea', h`<p>Write each word; <b>before</b> every word except the first, write a space. That way there are never extra spaces, not even at the end.</p>`],
    ['In code', h`<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\t')
        i++;
    if (!s[i])
        break;
    if (!first)
        write(1, " ", 1);
    first = 0;
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
        write(1, &amp;s[i++], 1);
}</pre>`],
  ],
  pgcd: [
    ["Euclid's algorithm", h`<p>The GCD of <code>a</code> and <code>b</code> is the same as the GCD of <code>b</code> and <code>a % b</code>. Repeat until the remainder is 0.</p>`],
    ['In code', h`<pre>while (b != 0)
{
    tmp = a % b;
    a = b;
    b = tmp;
}
printf("%d", a);</pre>
<p>The <code>\n</code> is always written at the end, even with the wrong number of arguments.</p>`],
  ],
  ft_range: [
    ['Size of the array', h`<p>There are <code>|end - start| + 1</code> numbers. Allocate <code>n * sizeof(int)</code>.</p>`],
    ['Direction', h`<p>If <code>start &lt;= end</code>, count up by 1; otherwise, count down.</p>
<pre>step = (start &lt;= end) ? 1 : -1;
i = 0;
while (i &lt; n)
{
    tab[i] = start;
    start += step;
    i++;
}</pre>`],
  ],
  add_prime_sum: [
    ['Three pieces', h`<ol><li>a simple <code>ft_atoi</code> to read the number;</li><li>an <code>is_prime(n)</code> function;</li><li>a <code>put_nbr(n)</code> function to print the sum with <code>write</code>.</li></ol>`],
    ['is_prime', h`<pre>int is_prime(int n)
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
<p>Testing divisors up to the square root (<code>d * d &lt;= n</code>) is enough.</p>`],
    ['Add up and print', h`<pre>sum = 0;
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
write(1, "\n", 1);</pre>`],
  ],
  expand_str: [
    ['Reuse epur_str', h`<p>The logic is the same: write each word and, <b>before</b> every word except the first, write the separator. Only the separator changes: <code>"   "</code> instead of <code>" "</code>.</p>`],
    ['In code', h`<pre>first = 1;
while (s[i])
{
    while (s[i] == ' ' || s[i] == '\t')
        i++;
    if (!s[i])
        break;
    if (!first)
        write(1, "   ", 3);
    first = 0;
    while (s[i] &amp;&amp; s[i] != ' ' &amp;&amp; s[i] != '\t')
        write(1, &amp;s[i++], 1);
}</pre>`],
  ],
  ft_atoi_base: [
    ['Value of each digit', h`<pre>int digit_value(char c)
{
    if (c &gt;= '0' &amp;&amp; c &lt;= '9')
        return (c - '0');
    if (c &gt;= 'a' &amp;&amp; c &lt;= 'f')
        return (c - 'a' + 10);
    if (c &gt;= 'A' &amp;&amp; c &lt;= 'F')
        return (c - 'A' + 10);
    return (-1);
}</pre>`],
    ['Sign and conversion', h`<p>It is the same as <code>ft_atoi</code>, but you multiply by <code>str_base</code> instead of 10 and stop when the digit is not valid <b>in this base</b>.</p>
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
return (result * sign);</pre>`],
  ],
  ft_list_size: [
    ['Walk through the list', h`<p>A linked list has no indexes: you start at the first element and follow <code>next</code> until you reach <code>NULL</code>.</p>`],
    ['In code', h`<pre>#include "ft_list.h"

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
<p>If the list is empty (<code>NULL</code>), the loop never runs and it returns 0.</p>`],
  ],
  ft_rrange: [
    ['Size of the array', h`<p>There are <code>|end - start| + 1</code> numbers. Allocate <code>n * sizeof(int)</code>.</p>`],
    ['Direction', h`<p>Start at <code>end</code> and move towards <code>start</code>.</p>
<pre>step = (end &lt;= start) ? 1 : -1;
i = 0;
while (i &lt; n)
{
    tab[i] = end;
    end += step;
    i++;
}</pre>`],
  ],
  hidenp: [
    ["It's wdmatch again", h`<p>The logic is the same as <code>wdmatch</code>: one index per string, and you only move forward in the 1st when the characters match. Only what you write at the end changes.</p>`],
    ['In code', h`<pre>i = 0;
j = 0;
while (s1[i] &amp;&amp; s2[j])
{
    if (s1[i] == s2[j])
        i++;
    j++;
}
if (s1[i] == '\0')
    write(1, "1", 1);
else
    write(1, "0", 1);</pre>
<p>With an empty <code>s1</code>, <code>s1[0]</code> is already <code>'\0'</code>, so it writes 1.</p>`],
  ],
  lcm: [
    ['The simple way', h`<p>Start at the larger of the two and count up until you find a number divisible by both.</p>
<pre>if (a == 0 || b == 0)
    return (0);
n = (a &gt; b) ? a : b;
while (n % a != 0 || n % b != 0)
    n++;
return (n);</pre>`],
    ['With the GCD (faster)', h`<p>Compute the GCD as in <code>pgcd</code> (Euclid's algorithm) and use <code>a / gcd * b</code>. Dividing before multiplying avoids numbers that are too large.</p>`],
  ],
  paramsum: [
    ['The number is in argc', h`<p><code>argc</code> also counts the program name, so the number of arguments is <code>argc - 1</code>. All the work is printing that number with only <code>write</code>.</p>`],
    ['Write a number', h`<pre>void put_nbr(int n)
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
<p><code>(void)argv;</code> avoids the unused parameter error with <code>-Werror</code>. Note the test with 12 arguments: the number has two digits.</p>`],
  ],
  print_hex: [
    ['Read the number', h`<p>You only have <code>write</code>, so you need your own <code>atoi</code> (digits only, no sign).</p>
<pre>n = 0;
while (*s &gt;= '0' &amp;&amp; *s &lt;= '9')
    n = n * 10 + (*s++ - '0');</pre>`],
    ['Write in hexadecimal', h`<p>It is the same as <code>put_nbr</code>, but with 16 instead of 10, and with a table of digits:</p>
<pre>void print_hex(unsigned int n)
{
    char *digits = "0123456789abcdef";

    if (n &gt;= 16)
        print_hex(n / 16);
    write(1, &amp;digits[n % 16], 1);
}</pre>
<p><code>0</code> must also be printed (test <code>./a.out 0</code>).</p>`],
  ],
  rstr_capitalizer: [
    ['One line per argument', h`<p>Go through <code>argv[1]</code> to <code>argv[argc - 1]</code>; each one gives a line. If <code>argc == 1</code>, just write <code>\n</code>.</p>`],
    ['Decide each character', h`<pre>c = s[i];
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c += 32;                               /* everything lowercase */
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
    &amp;&amp; (s[i + 1] == ' ' || s[i + 1] == '\t' || s[i + 1] == '\0'))
    c -= 32;                               /* last letter: uppercase */
write(1, &amp;c, 1);</pre>`],
  ],
  str_capitalizer: [
    ['One line per argument', h`<p>Go through <code>argv[1]</code> to <code>argv[argc - 1]</code>; each one gives a line. If <code>argc == 1</code>, just write <code>\n</code>.</p>`],
    ['Decide each character', h`<pre>c = s[i];
if (c &gt;= 'A' &amp;&amp; c &lt;= 'Z')
    c += 32;                               /* everything lowercase */
if (c &gt;= 'a' &amp;&amp; c &lt;= 'z'
    &amp;&amp; (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\t'))
    c -= 32;                               /* start of a word */
write(1, &amp;c, 1);</pre>
<p>It is the mirror of <code>rstr_capitalizer</code>: you look at the character before instead of the one after.</p>`],
  ],
  tab_mult: [
    ['Pieces', h`<p>You need a simple <code>atoi</code> (digits only) and a <code>put_nbr</code> that writes numbers with <code>write</code>.</p>`],
    ['The loop', h`<pre>n = ft_atoi(argv[1]);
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
}</pre>`],
  ],
  ft_itoa: [
    ['Count the digits', h`<p>Use a <code>long</code> so you have no trouble with <code>-2147483648</code> (its positive does not fit in an <code>int</code>).</p>
<pre>long n = nbr;
len = (n &lt;= 0);          /* room for the '-' or for the '0' */
while (n != 0)
{
    n /= 10;
    len++;
}</pre>`],
    ['Fill from the end to the start', h`<pre>str = malloc(len + 1);
str[len] = '\0';
n = nbr;
if (n &lt; 0)
{
    str[0] = '-';
    n = -n;
}
if (n == 0)
    str[0] = '0';
while (n &gt; 0)
{
    str[--len] = n % 10 + '0';
    n /= 10;
}</pre>`],
  ],
  ft_split: [
    ['Plan', h`<ol><li>count the words;</li><li>allocate <code>count + 1</code> pointers;</li><li>for each word, allocate and copy;</li><li>put <code>NULL</code> at the end.</li></ol>`],
    ['Count the words', h`<pre>count = 0;
i = 0;
while (str[i])
{
    while (str[i] &amp;&amp; is_sep(str[i]))
        i++;
    if (str[i])
        count++;
    while (str[i] &amp;&amp; !is_sep(str[i]))
        i++;
}</pre>`],
    ['Copy each word', h`<pre>/* start = start of the word, i = its end */
tab[k] = malloc(i - start + 1);
j = 0;
while (start &lt; i)
    tab[k][j++] = str[start++];
tab[k][j] = '\0';
k++;</pre>
<p>At the end: <code>tab[k] = NULL;</code></p>`],
  ],
  rev_wstr: [
    ['Walk from back to front', h`<p>Start at the end of the string. At each step find a word (its end and start), write it, and carry on to the left.</p>`],
    ['In code', h`<pre>i = len - 1;
first = 1;
while (i &gt;= 0)
{
    while (i &gt;= 0 &amp;&amp; is_blank(s[i]))
        i--;
    end = i;
    while (i &gt;= 0 &amp;&amp; !is_blank(s[i]))
        i--;
    if (end &gt; i)
    {
        if (!first)
            write(1, " ", 1);
        write(1, &amp;s[i + 1], end - i);
        first = 0;
    }
}</pre>`],
  ],
  flood_fill: [
    ['Recursion', h`<p>Save the character at the starting point. Then a recursive function paints one cell and calls itself for the 4 neighbours. It stops when it leaves the grid or finds a different character.</p>`],
    ['In code', h`<pre>static void fill(char **tab, t_point size, int x, int y, char c)
{
    if (x &lt; 0 || y &lt; 0 || x &gt;= size.x || y &gt;= size.y)
        return;
    if (tab[y][x] != c)
        return;
    tab[y][x] = 'F';
    fill(tab, size, x + 1, y, c);
    fill(tab, size, x - 1, y, c);
    fill(tab, size, x, y + 1, c);
    fill(tab, size, x, y - 1, c);
}

void flood_fill(char **tab, t_point size, t_point begin)
{
    fill(tab, size, begin.x, begin.y, tab[begin.y][begin.x]);
}</pre>
<p>Note: the grid is <code>tab[y][x]</code> (row first). Swapping <code>x</code> and <code>y</code> is the most common mistake.</p>`],
  ],
  fprime: [
    ['Divide while you can', h`<p>Start with the divisor 2. While the number is divisible, print the divisor and divide. When it no longer is, move on to the next divisor. Since you start with the small ones, you only ever find primes.</p>`],
    ['In code', h`<pre>n = atoi(argv[1]);
if (n == 1)
    printf("1");
f = 2;
first = 1;
while (n &gt; 1)
{
    if (n % f == 0)
    {
        if (!first)
            printf("*");
        printf("%d", f);
        first = 0;
        n /= f;
    }
    else
        f++;
}
printf("\n");</pre>
<p>With very large primes this gets slow; you can stop when <code>f * f &gt; n</code> and print the <code>n</code> that is left (it is prime).</p>`],
  ],
  ft_list_foreach: [
    ['Function pointers', h`<p><code>void (*f)(void *)</code> is a pointer to a function that takes a <code>void *</code> and returns nothing. You call the function with <code>(*f)(x)</code> (or just <code>f(x)</code>).</p>`],
    ['In code', h`<pre>void ft_list_foreach(t_list *begin_list, void (*f)(void *))
{
    while (begin_list)
    {
        (*f)(begin_list-&gt;data);
        begin_list = begin_list-&gt;next;
    }
}</pre>
<p>It is the same walk as <code>ft_list_size</code>; instead of counting, you call <code>f</code>.</p>`],
  ],
  ft_list_remove_if: [
    ['Why t_list **', h`<p>If the first element has to go, the caller must end up pointing to the second one. That is why you receive the address of the head pointer (<code>begin_list</code>) and can change it with <code>*begin_list = ...</code>.</p>`],
    ['Walk with a pointer to the pointer', h`<p>The trick: <code>cur</code> points to the <b>pointer</b> that leads to the current element (first <code>begin_list</code>, then the previous element's <code>next</code>). Removing is just redirecting that pointer.</p>
<pre>t_list **cur;
t_list *tmp;

cur = begin_list;
while (*cur)
{
    if ((*cmp)((*cur)-&gt;data, data_ref) == 0)
    {
        tmp = *cur;
        *cur = tmp-&gt;next;     /* skip the element */
        free(tmp);
    }
    else
        cur = &amp;(*cur)-&gt;next;
}</pre>
<p>Note that after removing you do <b>not</b> move forward: the new <code>*cur</code> must be checked too (equal elements in a row).</p>`],
  ],
  options: [
    ['Set the bits', h`<p>For each letter <code>c</code> of each option, set bit <code>c - 'a'</code>:</p>
<pre>opts |= 1 &lt;&lt; (c - 'a');</pre>
<p>Before that, check the special cases: if it is not a lowercase letter, write <code>Invalid Option</code> and stop; if it is <code>h</code>, write the usage and stop.</p>`],
    ['Print the 32 bits', h`<pre>i = 31;
while (i &gt;= 0)
{
    if ((opts &gt;&gt; i) &amp; 1)
        write(1, "1", 1);
    else
        write(1, "0", 1);
    if (i % 8 == 0 &amp;&amp; i != 0)
        write(1, " ", 1);
    i--;
}
write(1, "\n", 1);</pre>
<p>Use an <code>unsigned int</code> for <code>opts</code>.</p>`],
  ],
  rostring: [
    ['Remember the first word', h`<p>Skip the leading spaces and remember where the first word starts and ends (<code>start</code> and <code>end</code>). Don't write it yet.</p>`],
    ['Write the rest, then the first word', h`<p>Write the other words as in <code>epur_str</code> (a space before each one, except the first one you write). At the end, write the first word, with a space before it if you have already written something.</p>
<pre>if (end &gt; start)
{
    if (wrote_any)
        write(1, " ", 1);
    write(1, &amp;s[start], end - start);
}
write(1, "\n", 1);</pre>`],
  ],
  sort_int_tab: [
    ['Bubble sort', h`<p>Walk through the array and swap every pair of neighbours that is out of order. After one pass, the largest is at the end. Repeat until there are no swaps.</p>`],
    ['In code', h`<pre>i = 0;
while (i + 1 &lt; size)
{
    if (tab[i] &gt; tab[i + 1])
    {
        tmp = tab[i];
        tab[i] = tab[i + 1];
        tab[i + 1] = tmp;
        i = 0;              /* start over */
    }
    else
        i++;
}</pre>
<p>Use <code>i + 1 &lt; size</code> and not <code>i &lt; size - 1</code>: with <code>size == 0</code> (unsigned), <code>size - 1</code> is a huge number.</p>`],
  ],
  sort_list: [
    ['Swap the data, not the nodes', h`<p>The simplest way is the one from <code>sort_int_tab</code>: compare each element with the next and, if they are not in the right order (<code>cmp(a, b) == 0</code>), swap the <code>data</code> <b>values</b>. That way the first node is still the first and you can return <code>lst</code>.</p>`],
    ['In code', h`<pre>t_list *cur;
int tmp;

cur = lst;
while (cur &amp;&amp; cur-&gt;next)
{
    if (!cmp(cur-&gt;data, cur-&gt;next-&gt;data))
    {
        tmp = cur-&gt;data;
        cur-&gt;data = cur-&gt;next-&gt;data;
        cur-&gt;next-&gt;data = tmp;
        cur = lst;          /* start over */
    }
    else
        cur = cur-&gt;next;
}
return (lst);</pre>`],
  ],
};
