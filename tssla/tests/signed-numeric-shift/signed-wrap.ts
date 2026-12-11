function shift(value: number, count: number): number { return value >> count; }
console.log(shift(2147483647, 0), shift(2147483648, 0), shift(4294967295, 0));
console.log(shift(-2147483648, 0), shift(-2147483649, 0), shift(-4294967297, 0));
console.log(shift(-1, 0), shift(-1, 1), shift(-1, 31));
console.log(shift(2147483647, 31), shift(-2147483648, 31), shift(-2147483649, 31));
