#include <unistd.h>

void	put_new(char *s, int *seen)
{
	int	i;

	i = 0;
	while (s[i])
	{
		if (!seen[(unsigned char)s[i]])
		{
			seen[(unsigned char)s[i]] = 1;
			write(1, &s[i], 1);
		}
		i++;
	}
}

int	main(int argc, char **argv)
{
	int	seen[256];
	int	i;

	if (argc == 3)
	{
		i = 0;
		while (i < 256)
			seen[i++] = 0;
		put_new(argv[1], seen);
		put_new(argv[2], seen);
	}
	write(1, "\n", 1);
	return (0);
}
