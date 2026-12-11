#include <unistd.h>
int main(int c,char**v){if(c==2)for(char*s=v[1];*s;s++){int n=1;if(*s>='a'&&*s<='z')n=*s-'a'+1;else if(*s>='A'&&*s<='Z')n=*s-'A'+1;while(n--)write(1,s,1);}write(1,"\n",1);return 0;}
