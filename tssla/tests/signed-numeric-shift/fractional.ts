function shift(value: number, count: number): number { return value >> count; }
console.log(shift(-8.9, 1.9), shift(8.9, -1.9), shift(-8.9, -1.9));
console.log(shift(-4294967297.75, 0), shift(4294967297.75, 0));
console.log(shift(4503599627370495.5, 0), shift(-4503599627370495.5, 0));
console.log(shift(2147483651.25, 4503599627370495.5), shift(2147483651.25, -4503599627370495.5));
