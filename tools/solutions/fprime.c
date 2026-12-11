#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){if(c==2){int n=atoi(v[1]);if(n==1)printf("1");int f=2,first=1;while(n>1){if(n%f==0){printf(first?"%d":"*%d",f);first=0;n/=f;}else f++;}}printf("\n");return 0;}
