#include <unistd.h>
int main(int c,char**v){if(c==2)for(char*s=v[1];*s;s++){if(*s=='_'){s++;if(!*s)break;char x=*s;if(x>='a'&&x<='z')x-=32;write(1,&x,1);}else write(1,s,1);}write(1,"\n",1);return 0;}
