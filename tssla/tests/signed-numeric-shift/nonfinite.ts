function shift(value: number, count: number): number { return value >> count; }
console.log(shift(0, 1), shift(-0, -0), 1 / shift(-0, 0) > 0);
console.log(shift(Infinity, 0), shift(-Infinity, 0), shift(NaN, 1));
console.log(shift(2147483648, Infinity), shift(2147483648, -Infinity), shift(2147483648, NaN));
console.log(shift(Number.MIN_VALUE, 0), shift(-Number.MIN_VALUE, 0));
