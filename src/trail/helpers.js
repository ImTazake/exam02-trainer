// Pieces shared by the trail's lessons (src/trail/*.js).

export const h = String.raw;

// prints a number in the test mains (allowed there: the person's code only gets write)
export const NBR = `static void\tput_nbr_t(long n)
{
\tchar\tc;

\tif (n < 0)
\t{
\t\twrite(1, "-", 1);
\t\tn = -n;
\t}
\tif (n > 9)
\t\tput_nbr_t(n / 10);
\tc = '0' + n % 10;
\twrite(1, &c, 1);
}
`;

export const PROGRAM = `#include <unistd.h>

int\tmain(int argc, char **argv)
{
\t
\twrite(1, "\\n", 1);
\treturn (0);
}
`;

export const fn = (head, body = '\t\n') => `#include <unistd.h>\n\n${head}\n{\n${body}}\n`;


// a list node for the list lessons, as in the exam's ft_list.h (with an int)
export const NODE = `typedef struct s_node
{
\tint\t\t\t\tdata;
\tstruct s_node\t*next;
}\tt_node;
`;
// builds a list from the arguments (atoi of each), for the list test mains
export const LIST_MAIN = `${NODE}
static t_node\t*build(int argc, char **argv)
{
\tt_node\t*head;
\tt_node\t*n;
\tint\t\ti;

\thead = NULL;
\ti = argc - 1;
\twhile (i >= 1)
\t{
\t\tn = malloc(sizeof(t_node));
\t\tn->data = atoi(argv[i--]);
\t\tn->next = head;
\t\thead = n;
\t}
\treturn (head);
}
`;
