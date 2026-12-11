#include <stddef.h>
size_t ft_strspn(const char*s,const char*a){size_t i=0;while(s[i]){int f=0;for(int j=0;a[j];j++)if(s[i]==a[j])f=1;if(!f)break;i++;}return i;}
