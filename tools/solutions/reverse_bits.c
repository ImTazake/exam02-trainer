unsigned char reverse_bits(unsigned char o){unsigned char r=0;for(int i=0;i<8;i++){r=(r<<1)|(o&1);o>>=1;}return r;}
