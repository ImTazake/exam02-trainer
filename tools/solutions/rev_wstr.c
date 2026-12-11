#include <unistd.h>
#include <string.h>
int main(int c,char**v){if(c==2){char*s=v[1];int i=strlen(s)-1,f=1;while(i>=0){while(i>=0&&(s[i]==' '||s[i]=='\t'))i--;int e=i;while(i>=0&&s[i]!=' '&&s[i]!='\t')i--;if(e>i){if(!f)write(1," ",1);write(1,&s[i+1],e-i);f=0;}}}write(1,"\n",1);return 0;}
