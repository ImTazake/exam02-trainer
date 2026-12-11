#include "ft_list.h"
void ft_list_foreach(t_list*l,void(*f)(void*)){while(l){(*f)(l->data);l=l->next;}}
