#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){int n=c==2?atoi(v[1]):0,s=0;for(int i=2;i<=n;i++){int p=1;for(int d=2;d*d<=i;d++)if(i%d==0)p=0;if(p)s+=i;}printf("%d\n",s);return 0;}
