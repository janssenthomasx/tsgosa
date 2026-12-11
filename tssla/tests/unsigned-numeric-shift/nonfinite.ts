function shift(x: number, count: number): number { return x >>> count; }

console.log(shift(0, 1), shift(-0, 0), 1 / shift(-0, 0) > 0);
console.log(shift(Infinity, 0), shift(-Infinity, 0), shift(NaN, 1));
console.log(shift(13, Infinity), shift(13, -Infinity), shift(13, NaN), shift(13, -0));
console.log(shift(Number.MIN_VALUE, 0), shift(-Number.MIN_VALUE, 0));
