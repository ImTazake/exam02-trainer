#include <unistd.h>
#include <string.h>
int main(int c,char**v){if(c==2){char*s=v[1];int i=strlen(s)-1;while(i>=0&&(s[i]==' '||s[i]=='\t'))i--;int e=i;while(i>=0&&s[i]!=' '&&s[i]!='\t')i--;write(1,&s[i+1],e-i);}write(1,"\n",1);return 0;}
