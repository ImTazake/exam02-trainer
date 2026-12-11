#include <stdlib.h>
char*ft_itoa(int nbr){long n=nbr;int len=(n<=0);while(n){n/=10;len++;}char*s=malloc(len+1);s[len]=0;n=nbr;if(n<0){s[0]='-';n=-n;}if(n==0)s[0]='0';while(n>0){s[--len]=n%10+'0';n/=10;}return s;}
