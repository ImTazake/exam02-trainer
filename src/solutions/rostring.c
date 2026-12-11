#include <unistd.h>

int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

/* Writes the words of s from index i on, one space between them.
   Returns 1 if it wrote at least one word. */
int	put_words(char *s, int i)
{
	int	wrote;

	wrote = 0;
	while (s[i])
	{
		while (is_blank(s[i]))
			i++;
		if (!s[i])
			break ;
		if (wrote)
			write(1, " ", 1);
		wrote = 1;
		while (s[i] && !is_blank(s[i]))
			write(1, &s[i++], 1);
	}
	return (wrote);
}

int	main(int argc, char **argv)
{
	char	*s;
	int		start;
	int		end;

	if (argc >= 2)
	{
		s = argv[1];
		start = 0;
		while (is_blank(s[start]))
			start++;
		end = start;
		while (s[end] && !is_blank(s[end]))
			end++;
		if (put_words(s, end) && end > start)
			write(1, " ", 1);
		write(1, &s[start], end - start);
	}
	write(1, "\n", 1);
	return (0);
}
