#include <stdlib.h>
static int sep(char c){return c==' '||c=='\t'||c=='\n';}
char**ft_split(char*str){int cnt=0,i=0;while(str[i]){while(str[i]&&sep(str[i]))i++;if(str[i])cnt++;while(str[i]&&!sep(str[i]))i++;}char**t=malloc((cnt+1)*sizeof(char*));int k=0;i=0;while(str[i]){while(str[i]&&sep(str[i]))i++;int st=i;while(str[i]&&!sep(str[i]))i++;if(i>st){t[k]=malloc(i-st+1);int j=0;while(st<i)t[k][j++]=str[st++];t[k][j]=0;k++;}}t[k]=0;return t;}
