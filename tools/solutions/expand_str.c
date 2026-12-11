#include <unistd.h>
int main(int c,char**v){if(c==2){char*s=v[1];int i=0,f=1;while(s[i]){while(s[i]==' '||s[i]=='\t')i++;if(!s[i])break;if(!f)write(1,"   ",3);f=0;while(s[i]&&s[i]!=' '&&s[i]!='\t')write(1,&s[i++],1);}}write(1,"\n",1);return 0;}
