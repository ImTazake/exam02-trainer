#include <unistd.h>
int main(int c,char**v){if(c==3){int seen[256]={0};for(char*s=v[2];*s;s++)seen[(unsigned char)*s]=1;for(char*s=v[1];*s;s++)if(seen[(unsigned char)*s]==1){write(1,s,1);seen[(unsigned char)*s]=2;}}write(1,"\n",1);return 0;}
