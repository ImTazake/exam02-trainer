#include <unistd.h>

void	capitalize(char *s)
{
	int		i;
	char	c;

	i = 0;
	while (s[i])
	{
		c = s[i];
		if (c >= 'A' && c <= 'Z')
			c += 32;
		if (c >= 'a' && c <= 'z'
			&& (i == 0 || s[i - 1] == ' ' || s[i - 1] == '\t'))
			c -= 32;
		write(1, &c, 1);
		i++;
	}
	write(1, "\n", 1);
}

int	main(int argc, char **argv)
{
	int	i;

	if (argc == 1)
		write(1, "\n", 1);
	i = 1;
	while (i < argc)
		capitalize(argv[i++]);
	return (0);
}
