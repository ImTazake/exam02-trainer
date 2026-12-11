static int val(char c){if(c>='0'&&c<='9')return c-'0';if(c>='a'&&c<='f')return c-'a'+10;if(c>='A'&&c<='F')return c-'A'+10;return 99;}
int ft_atoi_base(const char*s,int b){int sg=1,r=0;if(*s=='-'){sg=-1;s++;}while(val(*s)<b){r=r*b+val(*s);s++;}return r*sg;}
