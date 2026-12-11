#include <unistd.h>

int	is_blank(char c)
{
	return (c == ' ' || c == '\t');
}

int	main(int argc, char **argv)
{
	int	i;
	int	end;

	if (argc == 2)
	{
		i = 0;
		while (argv[1][i])
			i++;
		i--;
		while (i >= 0 && is_blank(argv[1][i]))
			i--;
		end = i;
		while (i >= 0 && !is_blank(argv[1][i]))
			i--;
		write(1, &argv[1][i + 1], end - i);
	}
	write(1, "\n", 1);
	return (0);
}
