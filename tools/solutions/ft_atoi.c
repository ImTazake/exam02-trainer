int ft_atoi(const char*s){int sg=1,r=0;while(*s==' '||(*s>='\t'&&*s<='\r'))s++;if(*s=='-'||*s=='+'){if(*s=='-')sg=-1;s++;}while(*s>='0'&&*s<='9')r=r*10+(*s++-'0');return r*sg;}
