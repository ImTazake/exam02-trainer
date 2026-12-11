#include <unistd.h>
int main(int c,char**v){if(c==4&&v[2][0]&&!v[2][1]&&v[3][0]&&!v[3][1])for(char*s=v[1];*s;s++)write(1,*s==v[2][0]?v[3]:s,1);write(1,"\n",1);return 0;}
