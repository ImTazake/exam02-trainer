#include <unistd.h>
int main(int c,char**v){if(c==3){int seen[256]={0};for(int k=1;k<=2;k++)for(char*s=v[k];*s;s++)if(!seen[(unsigned char)*s]){seen[(unsigned char)*s]=1;write(1,s,1);}}write(1,"\n",1);return 0;}
