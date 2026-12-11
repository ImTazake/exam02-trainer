#include <stdlib.h>

char	*ft_itoa(int nbr)
{
	char	*str;
	long	n;
	int		len;

	n = nbr;
	len = (n <= 0);
	while (n != 0)
	{
		n /= 10;
		len++;
	}
	str = malloc(len + 1);
	if (!str)
		return (NULL);
	str[len] = '\0';
	n = nbr;
	if (n < 0)
	{
		str[0] = '-';
		n = -n;
	}
	if (n == 0)
		str[0] = '0';
	while (n > 0)
	{
		str[--len] = n % 10 + '0';
		n /= 10;
	}
	return (str);
}
