#include <unistd.h>
int main(int c,char**v){if(c==1)write(1,"\n",1);for(int k=1;k<c;k++){char*s=v[k];for(int i=0;s[i];i++){char x=s[i];if(x>='A'&&x<='Z')x+=32;if(x>='a'&&x<='z'&&(s[i+1]==' '||s[i+1]=='\t'||!s[i+1]))x-=32;write(1,&x,1);}write(1,"\n",1);}return 0;}
