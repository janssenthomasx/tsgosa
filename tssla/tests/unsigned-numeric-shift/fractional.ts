function shift(x: number, count: number): number { return x >>> count; }

console.log(shift(-8.9, 1.9), shift(8.9, -1), shift(-8.9, -1.9));
console.log(shift(-4294967297.75, 0), shift(4294967297.75, 0));
console.log(shift(4503599627370495.5, 0), shift(-4503599627370495.5, 0));
console.log(shift(129, -4294967295.75), shift(129, 35.99), shift(129, -33.8));
