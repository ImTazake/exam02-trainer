export const isBlank = (c) => c === ' ' || c === '\t';

/** Split on spaces and tabs, dropping empty pieces. */
export const words = (s) => s.split(/[ \t]+/).filter(Boolean);

export const PROGRAM_STARTER = `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\t
\treturn (0);
}
`;

/** Map each ASCII letter with fn(code, base), leave the rest. */
export const mapLetters = (s, fn) =>
  s.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(base + fn(c.charCodeAt(0) - base));
  });
