// Manual pages for the `man` command of the terminal: the functions the subjects allow, the
// libc functions the exercises reproduce, and ascii(7) and operator(7). Short versions of the
// Linux pages, in English like on the exam machines.
//
// Format: a heading starts at column 0 (shown in bold), the text under it is indented 7 spaces.

const PAGES = [
  {
    name: 'write', section: 2, aliases: [],
    text: `NAME
       write - write to a file descriptor

SYNOPSIS
       #include <unistd.h>

       ssize_t write(int fd, const void *buf, size_t count);

DESCRIPTION
       write() writes up to count bytes from the buffer starting at buf to
       the file referred to by the file descriptor fd.

       The standard file descriptors are:
              0   standard input   (STDIN_FILENO)
              1   standard output  (STDOUT_FILENO)
              2   standard error   (STDERR_FILENO)

       write() does not add anything after the bytes: to end a line, write
       the character '\\n' yourself. It does not stop at a '\\0' either: it
       writes exactly count bytes, so count must not go past the end of buf.

RETURN VALUE
       On success, the number of bytes written is returned. On error, -1 is
       returned, and errno is set to indicate the error.

       If count is zero, write() returns 0 and writes nothing.

EXAMPLES
       write(1, "a", 1);          /* one character            */
       write(1, &c, 1);           /* the char in variable c   */
       write(1, s, len);          /* len bytes of string s    */
       write(1, "\\n", 1);         /* a newline                */

SEE ALSO
       printf(3), ascii(7)`,
  },
  {
    name: 'malloc', section: 3, aliases: ['free', 'calloc', 'realloc'],
    text: `NAME
       malloc, free, calloc, realloc - allocate and free dynamic memory

SYNOPSIS
       #include <stdlib.h>

       void *malloc(size_t size);
       void free(void *ptr);
       void *calloc(size_t nmemb, size_t size);
       void *realloc(void *ptr, size_t size);

DESCRIPTION
   malloc()
       The malloc() function allocates size bytes and returns a pointer to
       the allocated memory. The memory is not initialized. If size is 0,
       then malloc() returns a unique pointer value that can later be
       successfully passed to free().

   free()
       The free() function frees the memory space pointed to by ptr, which
       must have been returned by a previous call to malloc() or related
       functions. Otherwise, or if ptr has already been freed, undefined
       behavior occurs. If ptr is NULL, no operation is performed.

   calloc()
       The calloc() function allocates memory for an array of nmemb
       elements of size bytes each and returns a pointer to the allocated
       memory. The memory is set to zero.

   realloc()
       The realloc() function changes the size of the memory block pointed
       to by ptr to size bytes. The contents will be unchanged in the range
       from the start of the region up to the minimum of the old and new
       sizes. If the new size is larger than the old size, the added memory
       will not be initialized.

       If ptr is NULL, then the call is equivalent to malloc(size). If size
       is equal to zero, and ptr is not NULL, then the call is equivalent
       to free(ptr). The block may be moved: use the returned pointer, not
       ptr, afterwards.

RETURN VALUE
       The malloc(), calloc() and realloc() functions return a pointer to
       the allocated memory, or NULL if the request fails. free() returns
       no value.

       If realloc() fails, the original block is left untouched; it is not
       freed or moved.

NOTES
       To store a string of n characters, allocate n + 1 bytes: the last
       one is for the terminating '\\0'.

           char *s = malloc(sizeof(char) * (len + 1));
           if (!s)
               return (NULL);

SEE ALSO
       strdup(3)`,
  },
  {
    name: 'atoi', section: 3, aliases: ['atol', 'atoll'],
    text: `NAME
       atoi, atol, atoll - convert a string to an integer

SYNOPSIS
       #include <stdlib.h>

       int atoi(const char *nptr);
       long atol(const char *nptr);
       long long atoll(const char *nptr);

DESCRIPTION
       The atoi() function converts the initial portion of the string
       pointed to by nptr to int.

       The string may begin with an arbitrary amount of white space (as
       determined by isspace(3): ' ', '\\t', '\\n', '\\v', '\\f', '\\r'),
       followed by a single optional '+' or '-' sign. Then come the digits;
       the conversion stops at the first character that is not a digit.

       atol() and atoll() behave the same as atoi(), except that they
       convert the initial portion of the string to their return type of
       long or long long.

RETURN VALUE
       The converted value, or 0 if there are no digits.

EXAMPLES
       atoi("42")          ->  42
       atoi("   -42abc")   ->  -42
       atoi("+7")          ->  7
       atoi("--7")         ->  0
       atoi("- 7")         ->  0
       atoi("abc")         ->  0

BUGS
       errno is not set on error, and there is no way to tell "0" from an
       invalid string. If the value does not fit in an int, the behavior is
       undefined.

SEE ALSO
       ascii(7)`,
  },
  {
    name: 'printf', section: 3, aliases: [],
    text: `NAME
       printf - formatted output conversion

SYNOPSIS
       #include <stdio.h>

       int printf(const char *format, ...);

DESCRIPTION
       printf() writes output to stdout under the control of a format
       string that specifies how subsequent arguments are converted for
       output.

       The format string is composed of ordinary characters (not %), which
       are copied unchanged, and conversion specifications, each of which
       results in fetching zero or more subsequent arguments. Each
       conversion specification is introduced by the character %, and ends
       with a conversion specifier. In between there may be flags, a
       minimum field width and a precision.

   Conversion specifiers
       d, i   The int argument is converted to signed decimal notation.

       u      The unsigned int argument is converted to unsigned decimal.

       x, X   The unsigned int argument is converted to unsigned
              hexadecimal (x uses abcdef, X uses ABCDEF).

       c      The int argument is converted to an unsigned char, and the
              resulting character is written.

       s      The const char * argument is a string; characters are
              written up to (but not including) the terminating '\\0'.

       p      The void * pointer argument is printed in hexadecimal.

       %      A '%' is written. The complete specification is '%%'.

   Length modifiers
       l      ld, lu, lx: the argument is a long or unsigned long.

   Field width and flags
       %5d    pads with spaces on the left to at least 5 characters.
       %-5d   pads on the right.
       %05d   pads with zeros.

RETURN VALUE
       Upon successful return, printf() returns the number of characters
       printed (excluding the null byte used to end output to strings). If
       an output error is encountered, a negative value is returned.

NOTES
       printf() buffers its output: it is written when a '\\n' is printed or
       the program ends. Mixing printf() and write() can therefore change
       the order of the output.

EXAMPLES
       printf("%d\\n", 42);              ->  42
       printf("[%s]\\n", "abc");         ->  [abc]
       printf("%x %X\\n", 255, 255);     ->  ff FF
       printf("%c%c\\n", 'o', 'k');      ->  ok

SEE ALSO
       write(2)`,
  },
  {
    name: 'exit', section: 3, aliases: [],
    text: `NAME
       exit - cause normal process termination

SYNOPSIS
       #include <stdlib.h>

       void exit(int status);

DESCRIPTION
       The exit() function causes normal process termination, and the value
       of status is returned to the parent (only the least significant 8
       bits are kept). Output buffered by printf(3) is flushed first.

       The C standard specifies two constants, EXIT_SUCCESS (0) and
       EXIT_FAILURE (1), that may be passed to exit().

       In main(), "return (n);" does the same as "exit(n);".

RETURN VALUE
       The exit() function does not return.`,
  },
  {
    name: 'strlen', section: 3, aliases: [],
    text: `NAME
       strlen - calculate the length of a string

SYNOPSIS
       #include <string.h>

       size_t strlen(const char *s);

DESCRIPTION
       The strlen() function calculates the length of the string pointed to
       by s, excluding the terminating null byte ('\\0').

RETURN VALUE
       The strlen() function returns the number of bytes in the string
       pointed to by s.

EXAMPLES
       strlen("hello")   ->  5
       strlen("")        ->  0

SEE ALSO
       strcpy(3), strdup(3)`,
  },
  {
    name: 'strcpy', section: 3, aliases: ['strncpy'],
    text: `NAME
       strcpy, strncpy - copy a string

SYNOPSIS
       #include <string.h>

       char *strcpy(char *dst, const char *src);
       char *strncpy(char *dst, const char *src, size_t n);

DESCRIPTION
       The strcpy() function copies the string pointed to by src, including
       the terminating null byte ('\\0'), to the buffer pointed to by dst.
       The strings may not overlap, and the destination string dst must be
       large enough to receive the copy.

       The strncpy() function is similar, except that at most n bytes of
       src are copied. If there is no null byte among the first n bytes of
       src, the string placed in dst will not be null-terminated. If src is
       shorter than n, the rest of dst is filled with null bytes.

RETURN VALUE
       The strcpy() and strncpy() functions return a pointer to the
       destination string dst.

SEE ALSO
       strdup(3), strlen(3)`,
  },
  {
    name: 'strcmp', section: 3, aliases: ['strncmp'],
    text: `NAME
       strcmp, strncmp - compare two strings

SYNOPSIS
       #include <string.h>

       int strcmp(const char *s1, const char *s2);
       int strncmp(const char *s1, const char *s2, size_t n);

DESCRIPTION
       The strcmp() function compares the two strings s1 and s2. The
       comparison is done using unsigned characters, one at a time, and
       stops at the first difference or at the end of the strings.

       strcmp() returns an integer indicating the result of the comparison,
       as follows:

       - 0, if the s1 and s2 are equal;
       - a negative value if s1 is less than s2;
       - a positive value if s1 is greater than s2.

       The strncmp() function is similar, except it compares only the first
       (at most) n bytes of s1 and s2.

RETURN VALUE
       The strcmp() and strncmp() functions return an integer less than,
       equal to, or greater than zero if s1 (or the first n bytes thereof)
       is found, respectively, to be less than, to match, or be greater
       than s2.

       On Linux (glibc) the value is in practice the difference between the
       first two bytes that differ: (unsigned char)s1[i] - (unsigned char)s2[i].

EXAMPLES
       strcmp("abc", "abc")   ->  0
       strcmp("abc", "abd")   ->  -1   ('c' - 'd')
       strcmp("abc", "ab")    ->  99   ('c' - '\\0')

SEE ALSO
       ascii(7)`,
  },
  {
    name: 'strdup', section: 3, aliases: ['strndup'],
    text: `NAME
       strdup, strndup - duplicate a string

SYNOPSIS
       #include <string.h>

       char *strdup(const char *s);
       char *strndup(const char *s, size_t n);

DESCRIPTION
       The strdup() function returns a pointer to a new string which is a
       duplicate of the string s. Memory for the new string is obtained
       with malloc(3), and can be freed with free(3).

       The strndup() function is similar, but copies at most n bytes. If s
       is longer than n, only n bytes are copied, and a terminating null
       byte ('\\0') is added.

RETURN VALUE
       On success, the strdup() function returns a pointer to the
       duplicated string. It returns NULL if insufficient memory was
       available.

SEE ALSO
       malloc(3), strcpy(3), strlen(3)`,
  },
  {
    name: 'strspn', section: 3, aliases: ['strcspn'],
    text: `NAME
       strspn, strcspn - get length of a prefix substring

SYNOPSIS
       #include <string.h>

       size_t strspn(const char *s, const char *accept);
       size_t strcspn(const char *s, const char *reject);

DESCRIPTION
       The strspn() function calculates the length (in bytes) of the
       initial segment of s which consists entirely of bytes in accept.

       The strcspn() function calculates the length of the initial segment
       of s which consists entirely of bytes not in reject.

RETURN VALUE
       The strspn() function returns the number of bytes in the initial
       segment of s which consist only of bytes from accept.

       The strcspn() function returns the number of bytes in the initial
       segment of s which are not in the string reject.

EXAMPLES
       strspn("aabbcd", "ab")    ->  4
       strspn("xab", "ab")       ->  0
       strcspn("hello", "lo")    ->  2
       strcspn("hello", "xyz")   ->  5   (the length of s)

SEE ALSO
       strpbrk(3)`,
  },
  {
    name: 'strpbrk', section: 3, aliases: [],
    text: `NAME
       strpbrk - search a string for any of a set of bytes

SYNOPSIS
       #include <string.h>

       char *strpbrk(const char *s, const char *accept);

DESCRIPTION
       The strpbrk() function locates the first occurrence in the string s
       of any of the bytes in the string accept.

RETURN VALUE
       The strpbrk() function returns a pointer to the byte in s that
       matches one of the bytes in accept, or NULL if no such byte is
       found.

EXAMPLES
       strpbrk("hello", "lo")    ->  pointer to "llo"
       strpbrk("hello", "xyz")   ->  NULL

SEE ALSO
       strspn(3), strcspn(3)`,
  },
  {
    name: 'ascii', section: 7, aliases: [],
    text: `NAME
       ascii - ASCII character set encoded in octal, decimal, and hexadecimal

DESCRIPTION
       ASCII is the American Standard Code for Information Interchange. It
       is a 7-bit code. The following table contains the 128 ASCII
       characters.

       Oct   Dec   Hex   Char                        Oct   Dec   Hex   Char
       ────────────────────────────────────────────────────────────────────────
${asciiTable()}

   Tables
       For convenience, below are more compact tables in hex and decimal.

          2 3 4 5 6 7       30 40 50 60 70 80 90 100 110 120
        -------------      ---------------------------------
       0:   0 @ P \` p     0:    (  2  <  F  P  Z  d   n   x
       1: ! 1 A Q a q     1:    )  3  =  G  Q  [  e   o   y
       2: " 2 B R b r     2:    *  4  >  H  R  \\  f   p   z
       3: # 3 C S c s     3: !  +  5  ?  I  S  ]  g   q   {
       4: $ 4 D T d t     4: "  ,  6  @  J  T  ^  h   r   |
       5: % 5 E U e u     5: #  -  7  A  K  U  _  i   s   }
       6: & 6 F V f v     6: $  .  8  B  L  V  \`  j   t   ~
       7: ' 7 G W g w     7: %  /  9  C  M  W  a  k   u  DEL
       8: ( 8 H X h x     8: &  0  :  D  N  X  b  l   v
       9: ) 9 I Y i y     9: '  1  ;  E  O  Y  c  m   w
       A: * : J Z j z
       B: + ; K [ k {
       C: , < L \\ l |
       D: - = M ] m }
       E: . > N ^ n ~
       F: / ? O _ o DEL

NOTES
       'a' - 'A' == 32, so c + 32 turns an uppercase letter into lowercase
       and c - 32 does the opposite. '0' is 48: c - '0' is the value of the
       digit c.

SEE ALSO
       atoi(3)`,
  },
  {
    name: 'operator', section: 7, aliases: [],
    text: `NAME
       operator - C operator precedence and order of evaluation

DESCRIPTION
       This manual page lists C operators and their precedence in
       evaluation.

       Operator                            Associativity   Notes
       () [] -> . ++ --                    left to right   [1]
       ! ~ ++ -- + - (type) * & sizeof     right to left   [2]
       * / %                               left to right
       + -                                 left to right
       << >>                               left to right
       < <= > >=                           left to right
       == !=                               left to right
       &                                   left to right
       ^                                   left to right
       |                                   left to right
       &&                                  left to right
       ||                                  left to right
       ?:                                  right to left
       = *= /= %= += -= <<= >>= &= ^= |=   right to left
       ,                                   left to right

       The following notes provide further information to the above table:

       [1] The ++ and -- operators at this precedence level are the postfix
           flavors of the operators.
       [2] The ++ and -- operators at this precedence level are the prefix
           flavors of the operators.

NOTES
       == binds tighter than &, so (n & 1 == 0) means (n & (1 == 0)):
       write ((n & 1) == 0). In the same way, write (1 << i) - 1, not
       1 << i - 1.

       *p++ is *(p++): it moves the pointer, not the value it points to.
       Use (*p)++ to increment the value.

SEE ALSO
       ascii(7)`,
  },
  {
    name: 'man', section: 1, aliases: [],
    text: `NAME
       man - an interface to the system reference manuals

SYNOPSIS
       man [section] page

DESCRIPTION
       man shows the manual page of a function or a topic. If a section is
       given, man only looks in that section of the manual.

       The sections used here are:
              1   Executable programs or shell commands
              2   System calls (functions provided by the kernel)
              3   Library calls (functions within program libraries)
              7   Miscellaneous

       The pages available are:
@@LIST@@

   Moving around the page
       q                  quit
       Space, f, PgDn     forward one window
       b, PgUp            backward one window
       Enter, j, ↓        forward one line
       k, ↑               backward one line
       g / G              go to the start / the end
       /pattern           search forward for pattern
       n / N              repeat the search forward / backward
       h                  show this help

EXAMPLES
       man write          the manual page of write(2)
       man 3 printf       printf(3), from the library section
       man ascii          the ASCII table`,
  },
];

function asciiTable() {
  const ctrl = ['NUL \'\\0\' (null character)', 'SOH (start of heading)', 'STX (start of text)', 'ETX (end of text)',
    'EOT (end of transmission)', 'ENQ (enquiry)', 'ACK (acknowledge)', 'BEL \'\\a\' (bell)',
    'BS  \'\\b\' (backspace)', 'HT  \'\\t\' (horizontal tab)', 'LF  \'\\n\' (new line)', 'VT  \'\\v\' (vertical tab)',
    'FF  \'\\f\' (form feed)', 'CR  \'\\r\' (carriage ret)', 'SO  (shift out)', 'SI  (shift in)',
    'DLE (data link escape)', 'DC1 (device control 1)', 'DC2 (device control 2)', 'DC3 (device control 3)',
    'DC4 (device control 4)', 'NAK (negative ack.)', 'SYN (synchronous idle)', 'ETB (end of trans. blk)',
    'CAN (cancel)', 'EM  (end of medium)', 'SUB (substitute)', 'ESC (escape)',
    'FS  (file separator)', 'GS  (group separator)', 'RS  (record separator)', 'US  (unit separator)'];
  const cell = (n) => {
    const name = n < 32 ? ctrl[n] : n === 32 ? 'SPACE' : n === 127 ? 'DEL' : n === 92 ? '\\  \'\\\\\'' : String.fromCharCode(n);
    return `${n.toString(8).padStart(3, '0')}   ${String(n).padStart(3)}   ${n.toString(16).toUpperCase().padStart(2, '0')}    ${name}`;
  };
  const rows = [];
  for (let i = 0; i < 64; i++) rows.push(`       ${cell(i).padEnd(46)}${cell(i + 64)}`);
  return rows.join('\n');
}

function listing() {
  return PAGES.filter((p) => p.name !== 'man')
    .map((p) => `              ${`${[p.name, ...p.aliases].join(', ')}`.padEnd(30)}(${p.section})`).join('\n');
}

/** The names `man` knows (for Tab completion). */
export const MAN_NAMES = PAGES.flatMap((p) => [p.name, ...p.aliases]).sort();

/** The page for a name, optionally in a section: { title, section, text } or null. */
export function findPage(name, section) {
  const page = PAGES.find((p) => p.name === name || p.aliases.includes(name));
  if (!page || (section && String(page.section) !== String(section))) return null;
  return { title: page.name.toUpperCase(), section: page.section, name: page.name, text: page.text.replace('@@LIST@@', listing) };
}

/** The page as lines for a terminal `cols` wide: header, body, footer (headings marked). */
export function renderPage(page, cols) {
  const w = Math.max(40, Math.min(cols, 80));
  const tag = `${page.title}(${page.section})`;
  const mid = page.section === 1 ? 'General Commands Manual' : page.section === 7 ? 'Miscellaneous Information Manual' : 'Library Functions Manual';
  const gap = Math.max(1, w - tag.length * 2 - mid.length);
  const left = Math.floor(gap / 2);
  const head = w >= tag.length * 2 + mid.length + 2 ? tag + ' '.repeat(left) + mid + ' '.repeat(gap - left) + tag : tag;
  const footL = 'Linux man-pages';
  const foot = footL + ' '.repeat(Math.max(1, w - footL.length - tag.length)) + tag;
  const lines = [{ text: head }, { text: '' }];
  for (const raw of page.text.split('\n')) {
    const heading = /^(\S| {3}\S)/.test(raw);
    if (raw.length <= cols) { lines.push({ text: raw, bold: heading }); continue; }
    const indent = raw.match(/^ */)[0];
    let rest = raw;
    while (rest.length > cols) {
      let cut = rest.lastIndexOf(' ', cols);
      if (cut <= indent.length) cut = cols;
      lines.push({ text: rest.slice(0, cut) });
      rest = indent + rest.slice(cut).trimStart();
    }
    lines.push({ text: rest });
  }
  lines.push({ text: '' }, { text: foot });
  return lines;
}
