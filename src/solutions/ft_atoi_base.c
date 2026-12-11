int	digit_value(char c)
{
	if (c >= '0' && c <= '9')
		return (c - '0');
	if (c >= 'a' && c <= 'f')
		return (c - 'a' + 10);
	if (c >= 'A' && c <= 'F')
		return (c - 'A' + 10);
	return (-1);
}

int	ft_atoi_base(const char *str, int str_base)
{
	int	sign;
	int	result;
	int	d;

	sign = 1;
	if (*str == '-')
	{
		sign = -1;
		str++;
	}
	result = 0;
	d = digit_value(*str);
	while (d != -1 && d < str_base)
	{
		result = result * str_base + d;
		str++;
		d = digit_value(*str);
	}
	return (result * sign);
}
