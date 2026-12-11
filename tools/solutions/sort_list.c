#include "list.h"
t_list *sort_list(t_list *l, int (*cmp)(int, int)){t_list*p=l;while(p&&p->next){if(!cmp(p->data,p->next->data)){int t=p->data;p->data=p->next->data;p->next->data=t;p=l;}else p=p->next;}return l;}
