#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){if(c==3){int a=atoi(v[1]),b=atoi(v[2]);while(b){int t=a%b;a=b;b=t;}printf("%d",a);}printf("\n");return 0;}
