#include <unistd.h>
int main(int c,char**v){if(c==2){int i=0;while(v[1][i])i++;while(i--)write(1,&v[1][i],1);}write(1,"\n",1);return 0;}
