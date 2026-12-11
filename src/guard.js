// Heap guard used by grademe for the exercises that may use malloc/free.
// Every file is compiled with `-include __guard.h`, which sends malloc/calloc/realloc/free to the
// functions in __guard.c. Each block gets a header (to keep a list of live blocks) and 16 guard bytes
// after it. Problems are reported on stderr as lines starting with "__GUARD__":
//   overflow <size>   a write past the end of a block of <size> bytes (found at free or at exit)
//   double            free of a block that was already freed
//   invalid           free of a pointer that malloc did not return
//   leak <bytes> <blocks>   blocks still allocated when the program ends (a warning only)
// New blocks are filled with 0xBE, so code that reads memory it never wrote shows it.

export const GUARD_H = `#ifndef GUARD_H
# define GUARD_H
# include <stdlib.h>
# include <string.h>
void	*__g_malloc(size_t n);
void	*__g_calloc(size_t count, size_t n);
void	*__g_realloc(void *p, size_t n);
void	__g_free(void *p);
# define malloc(n) __g_malloc(n)
# define calloc(c, n) __g_calloc(c, n)
# define realloc(p, n) __g_realloc(p, n)
# define free(p) __g_free(p)
#endif
`;

export const GUARD_C = `#undef malloc
#undef calloc
#undef realloc
#undef free
#include <stdlib.h>
#include <unistd.h>

#define MAGIC 0x6d616c6cu
#define DEAD 0x64656164u
#define TAIL 16

typedef struct s_blk
{
	struct s_blk	*prev;
	struct s_blk	*next;
	size_t			size;
	unsigned		magic;
}	t_blk;

#define HDR ((sizeof(t_blk) + 15) & ~(size_t)15)

static t_blk	*g_live;

static void	say(const char *s)
{
	size_t	n = 0;

	while (s[n])
		n++;
	write(2, s, n);
}

static void	say_num(size_t n)
{
	char	b[24];
	int		i = 23;

	b[i] = 0;
	do
	{
		b[--i] = '0' + n % 10;
		n /= 10;
	} while (n);
	say(b + i);
}

static int	tail_ok(t_blk *b)
{
	unsigned char	*t = (unsigned char *)b + HDR + b->size;
	int				i;

	for (i = 0; i < TAIL; i++)
		if (t[i] != 0xAB)
			return (0);
	return (1);
}

static void	die(const char *what, size_t n, int with_n)
{
	say("\\n__GUARD__ ");
	say(what);
	if (with_n)
	{
		say(" ");
		say_num(n);
	}
	say("\\n");
	_Exit(86);
}

static void	at_exit(void)
{
	t_blk	*b;
	size_t	bytes = 0;
	size_t	blocks = 0;

	for (b = g_live; b; b = b->next)
	{
		if (!tail_ok(b))
			die("overflow", b->size, 1);
		bytes += b->size;
		blocks++;
	}
	if (blocks)
	{
		say("__GUARD__ leak ");
		say_num(bytes);
		say(" ");
		say_num(blocks);
		say("\\n");
	}
}

__attribute__((constructor)) static void	init(void)
{
	atexit(at_exit);
}

void	*__g_malloc(size_t n)
{
	t_blk			*b = malloc(HDR + n + TAIL);
	unsigned char	*p;
	size_t			i;

	if (!b)
		return (NULL);
	b->size = n;
	b->magic = MAGIC;
	b->prev = NULL;
	b->next = g_live;
	if (g_live)
		g_live->prev = b;
	g_live = b;
	p = (unsigned char *)b + HDR;
	for (i = 0; i < n; i++)
		p[i] = 0xBE;
	for (i = 0; i < TAIL; i++)
		p[n + i] = 0xAB;
	return (p);
}

void	__g_free(void *p)
{
	t_blk	*b;

	if (!p)
		return ;
	if ((size_t)p < HDR)
		die("invalid", 0, 0);
	b = (t_blk *)((unsigned char *)p - HDR);
	if (b->magic == DEAD)
		die("double", 0, 0);
	if (b->magic != MAGIC)
		die("invalid", 0, 0);
	if (!tail_ok(b))
		die("overflow", b->size, 1);
	if (b->prev)
		b->prev->next = b->next;
	else
		g_live = b->next;
	if (b->next)
		b->next->prev = b->prev;
	b->magic = DEAD;
	free(b);
}

void	*__g_calloc(size_t count, size_t n)
{
	unsigned char	*p = __g_malloc(count * n);
	size_t			i;

	if (p)
		for (i = 0; i < count * n; i++)
			p[i] = 0;
	return (p);
}

void	*__g_realloc(void *p, size_t n)
{
	unsigned char	*q;
	t_blk			*b;
	size_t			i;

	if (!p)
		return (__g_malloc(n));
	b = (t_blk *)((unsigned char *)p - HDR);
	q = __g_malloc(n);
	if (!q)
		return (NULL);
	for (i = 0; i < n && i < b->size; i++)
		q[i] = ((unsigned char *)p)[i];
	__g_free(p);
	return (q);
}
`;

/** Parse the guard's report from a program's stderr. */
export function readGuard(stderr) {
  const lines = stderr.split('\n').filter((l) => l.startsWith('__GUARD__ '));
  let error = null;
  let leak = null;
  for (const l of lines) {
    const [, kind, a, b] = l.split(' ');
    if (kind === 'leak') leak = { bytes: Number(a), blocks: Number(b) };
    else error ??= { kind, size: a === undefined ? null : Number(a) };
  }
  return { error, leak };
}
