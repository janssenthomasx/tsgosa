function signedRight(value: number, count: number): number { return value >> count; }
console.log(signedRight(2147483648, 0));
console.log(signedRight(4294967297, 0));
console.log(signedRight(9, 32));
