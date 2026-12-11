unsigned int lcm(unsigned int a,unsigned int b){if(!a||!b)return 0;unsigned int x=a,y=b;while(y){unsigned int t=x%y;x=y;y=t;}return a/x*b;}
