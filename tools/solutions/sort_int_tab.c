void sort_int_tab(int*t,unsigned int n){for(unsigned int i=0;i+1<n;i++)for(unsigned int j=0;j+1<n-i;j++)if(t[j]>t[j+1]){int x=t[j];t[j]=t[j+1];t[j+1]=x;}}
