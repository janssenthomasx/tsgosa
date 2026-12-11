function shift(x: number, count: number): number { return x >>> count; }

console.log(shift(-1, -1), shift(-1, -32), shift(-1, -33));
console.log(shift(255, 31), shift(255, 32), shift(255, 63), shift(255, 64), shift(255, 65));
console.log(shift(255, 4294967297), shift(255, -4294967295));
