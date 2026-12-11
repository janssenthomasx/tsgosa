function invert(n: number): number { return -n; }
const numericZero = 0;
const arithmeticNegativeZero = -1 / Infinity;
console.log(1 / invert(numericZero), 1 / invert(arithmeticNegativeZero));
console.log(1 / (-0), 1 / (-(-0)), 1 / (-(2 - 2)), 1 / (2 - 2));
