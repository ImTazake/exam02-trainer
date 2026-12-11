#include <stdlib.h>

int	*ft_rrange(int start, int end)
{
	int	*tab;
	int	n;
	int	step;
	int	i;

	if (end <= start)
	{
		n = start - end + 1;
		step = 1;
	}
	else
	{
		n = end - start + 1;
		step = -1;
	}
	tab = malloc(sizeof(int) * n);
	if (!tab)
		return (NULL);
	i = 0;
	while (i < n)
	{
		tab[i] = end;
		end += step;
		i++;
	}
	return (tab);
}
