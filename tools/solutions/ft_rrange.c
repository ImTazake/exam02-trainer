#include <stdlib.h>
int*ft_rrange(int s,int e){int n=(e>s?e-s:s-e)+1;int*t=malloc(n*sizeof(int));int st=e<=s?1:-1;for(int i=0;i<n;i++){t[i]=e;e+=st;}return t;}
