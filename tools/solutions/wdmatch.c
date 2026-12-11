#include <unistd.h>
int main(int c,char**v){if(c==3){int i=0,j=0;while(v[1][i]&&v[2][j]){if(v[1][i]==v[2][j])i++;j++;}if(!v[1][i]){j=0;while(v[1][j])j++;write(1,v[1],j);}}write(1,"\n",1);return 0;}
