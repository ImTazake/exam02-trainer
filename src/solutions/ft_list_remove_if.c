#include <stdlib.h>
#include "ft_list.h"

void	ft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)())
{
	t_list	**cur;
	t_list	*tmp;

	cur = begin_list;
	while (*cur)
	{
		if ((*cmp)((*cur)->data, data_ref) == 0)
		{
			tmp = *cur;
			*cur = tmp->next;
			free(tmp);
		}
		else
			cur = &(*cur)->next;
	}
}
