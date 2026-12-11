#include "ft_list.h"
int ft_list_size(t_list*l){int n=0;while(l){n++;l=l->next;}return n;}
