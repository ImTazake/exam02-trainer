#include <unistd.h>
int main(int c,char**v){if(c==2)for(char*s=v[1];*s;s++){if(*s>='A'&&*s<='Z'){char x=*s+32;write(1,"_",1);write(1,&x,1);}else write(1,s,1);}write(1,"\n",1);return 0;}
