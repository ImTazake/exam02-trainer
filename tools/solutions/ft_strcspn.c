#include <stddef.h>
size_t ft_strcspn(const char*s,const char*r){size_t i=0;while(s[i]){for(int j=0;r[j];j++)if(s[i]==r[j])return i;i++;}return i;}
