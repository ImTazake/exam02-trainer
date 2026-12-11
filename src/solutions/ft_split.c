#include <stdlib.h>

int	is_sep(char c)
{
	return (c == ' ' || c == '\t' || c == '\n');
}

int	count_words(char *str)
{
	int	count;
	int	i;

	count = 0;
	i = 0;
	while (str[i])
	{
		while (str[i] && is_sep(str[i]))
			i++;
		if (str[i])
			count++;
		while (str[i] && !is_sep(str[i]))
			i++;
	}
	return (count);
}

char	*copy_word(char *start, int len)
{
	char	*word;
	int		i;

	word = malloc(len + 1);
	if (!word)
		return (NULL);
	i = 0;
	while (i < len)
	{
		word[i] = start[i];
		i++;
	}
	word[i] = '\0';
	return (word);
}

char	**ft_split(char *str)
{
	char	**tab;
	int		k;
	int		i;
	int		start;

	tab = malloc(sizeof(char *) * (count_words(str) + 1));
	if (!tab)
		return (NULL);
	k = 0;
	i = 0;
	while (str[i])
	{
		while (str[i] && is_sep(str[i]))
			i++;
		start = i;
		while (str[i] && !is_sep(str[i]))
			i++;
		if (i > start)
			tab[k++] = copy_word(&str[start], i - start);
	}
	tab[k] = NULL;
	return (tab);
}
