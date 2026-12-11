#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){if(c==4){int a=atoi(v[1]),b=atoi(v[3]);char o=v[2][0];int r=o=='+'?a+b:o=='-'?a-b:o=='*'?a*b:o=='/'?a/b:a%b;printf("%d",r);}printf("\n");return 0;}
