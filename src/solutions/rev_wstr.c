#include <unistd.h>

int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

int	main(int argc, char **argv)
{
	char	*s;
	int		i;
	int		end;
	int		first;

	if (argc == 2)
	{
		s = argv[1];
		i = 0;
		while (s[i])
			i++;
		i--;
		first = 1;
		while (i >= 0)
		{
			while (i >= 0 && is_blank(s[i]))
				i--;
			end = i;
			while (i >= 0 && !is_blank(s[i]))
				i--;
			if (end > i)
			{
				if (!first)
					write(1, " ", 1);
				write(1, &s[i + 1], end - i);
				first = 0;
			}
		}
	}
	write(1, "\n", 1);
	return (0);
}
