#include <unistd.h>
static void ph(unsigned int n){if(n>=16)ph(n/16);write(1,&"0123456789abcdef"[n%16],1);}
int main(int c,char**v){if(c==2){unsigned int n=0;for(char*s=v[1];*s>='0'&&*s<='9';s++)n=n*10+(*s-'0');ph(n);}write(1,"\n",1);return 0;}
