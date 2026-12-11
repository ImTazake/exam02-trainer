#include <stdlib.h>
int*ft_range(int s,int e){int n=(e>s?e-s:s-e)+1;int*t=malloc(n*sizeof(int));int st=s<=e?1:-1;for(int i=0;i<n;i++){t[i]=s;s+=st;}return t;}
