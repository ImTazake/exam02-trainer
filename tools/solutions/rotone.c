#include <unistd.h>
int main(int c,char**v){if(c==2)for(char*s=v[1];*s;s++){char x=*s;if(x=='z'||x=='Z')x-=25;else if((x>='a'&&x<'z')||(x>='A'&&x<'Z'))x++;write(1,&x,1);}write(1,"\n",1);return 0;}
