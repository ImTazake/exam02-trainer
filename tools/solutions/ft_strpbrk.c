#include <stddef.h>
char*ft_strpbrk(const char*a,const char*b){for(;*a;a++)for(const char*c=b;*c;c++)if(*a==*c)return (char*)a;return NULL;}
