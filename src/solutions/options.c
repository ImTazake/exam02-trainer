#include <unistd.h>

int	usage(void)
{
	write(1, "options: abcdefghijklmnopqrstuvwxyz\n", 36);
	return (0);
}

void	print_bits(unsigned int opts)
{
	int	i;

	i = 31;
	while (i >= 0)
	{
		if ((opts >> i) & 1)
			write(1, "1", 1);
		else
			write(1, "0", 1);
		if (i % 8 == 0 && i != 0)
			write(1, " ", 1);
		i--;
	}
	write(1, "\n", 1);
}

int	main(int argc, char **argv)
{
	unsigned int	opts;
	int				i;
	int				j;

	if (argc == 1)
		return (usage());
	opts = 0;
	i = 0;
	while (++i < argc)
	{
		if (argv[i][0] != '-')
			continue ;
		j = 0;
		while (argv[i][++j])
		{
			if (argv[i][j] < 'a' || argv[i][j] > 'z')
			{
				write(1, "Invalid Option\n", 15);
				return (0);
			}
			if (argv[i][j] == 'h')
				return (usage());
			opts |= 1u << (argv[i][j] - 'a');
		}
	}
	print_bits(opts);
	return (0);
}
