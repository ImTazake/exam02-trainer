#include <unistd.h>

int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

int	main(int argc, char **argv)
{
	int	i;
	int	first;

	if (argc == 2)
	{
		i = 0;
		first = 1;
		while (argv[1][i])
		{
			while (is_blank(argv[1][i]))
				i++;
			if (!argv[1][i])
				break ;
			if (!first)
				write(1, "   ", 3);
			first = 0;
			while (argv[1][i] && !is_blank(argv[1][i]))
				write(1, &argv[1][i++], 1);
		}
	}
	write(1, "\n", 1);
	return (0);
}
