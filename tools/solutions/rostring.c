#include <unistd.h>
static int bl(char c){return c==' '||c=='\t';}
int main(int c,char**v){if(c>=2){char*s=v[1];int i=0;while(bl(s[i]))i++;int fs=i;while(s[i]&&!bl(s[i]))i++;int fe=i;int any=0;while(s[i]){while(bl(s[i]))i++;if(!s[i])break;if(any)write(1," ",1);any=1;while(s[i]&&!bl(s[i]))write(1,&s[i++],1);}if(fe>fs){if(any)write(1," ",1);write(1,s+fs,fe-fs);}}write(1,"\n",1);return 0;}
