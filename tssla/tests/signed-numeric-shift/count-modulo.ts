function shift(value: number, count: number): number { return value >> count; }
console.log(shift(2147483648, -1), shift(2147483648, -32), shift(2147483648, -33));
console.log(shift(255, 31), shift(255, 32), shift(255, 63), shift(255, 64), shift(255, 65));
console.log(shift(2147483649, 4294967297), shift(2147483649, -4294967295));
