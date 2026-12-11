#include <unistd.h>
int main(int c,char**v){if(c==2)for(char*s=v[1];*s;s++){char x=*s;if(x>='a'&&x<='z')x=(x-'a'+13)%26+'a';else if(x>='A'&&x<='Z')x=(x-'A'+13)%26+'A';write(1,&x,1);}write(1,"\n",1);return 0;}
