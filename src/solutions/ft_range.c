#include <stdlib.h>

int	*ft_range(int start, int end)
{
	int	*tab;
	int	n;
	int	step;
	int	i;

	if (start <= end)
	{
		n = end - start + 1;
		step = 1;
	}
	else
	{
		n = start - end + 1;
		step = -1;
	}
	tab = malloc(sizeof(int) * n);
	if (!tab)
		return (NULL);
	i = 0;
	while (i < n)
	{
		tab[i] = start;
		start += step;
		i++;
	}
	return (tab);
}
