#include "flood_fill.h"

void	fill(char **tab, t_point size, t_point p, char c)
{
	if (p.x < 0 || p.y < 0 || p.x >= size.x || p.y >= size.y)
		return ;
	if (tab[p.y][p.x] != c)
		return ;
	tab[p.y][p.x] = 'F';
	fill(tab, size, (t_point){p.x + 1, p.y}, c);
	fill(tab, size, (t_point){p.x - 1, p.y}, c);
	fill(tab, size, (t_point){p.x, p.y + 1}, c);
	fill(tab, size, (t_point){p.x, p.y - 1}, c);
}

void	flood_fill(char **tab, t_point size, t_point begin)
{
	char	c;

	c = tab[begin.y][begin.x];
	if (c == 'F')
		return ;
	fill(tab, size, begin, c);
}
