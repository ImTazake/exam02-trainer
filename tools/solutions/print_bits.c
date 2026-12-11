#include <unistd.h>
void print_bits(unsigned char o){for(int i=7;i>=0;i--){char c=(o>>i&1)+'0';write(1,&c,1);}}
