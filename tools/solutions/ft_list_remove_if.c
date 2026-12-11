#include <stdlib.h>
#include "ft_list.h"
void ft_list_remove_if(t_list **b, void *ref, int (*cmp)()){while(*b){if((*cmp)((*b)->data,ref)==0){t_list*t=*b;*b=t->next;free(t);}else b=&(*b)->next;}}
