function shift(value: number, count: number): number { return value >> count; }
const justBelow = 19342813113834064647815168;
const limit = 19342813113834066795298816;
const justAbove = 19342813113834071090266112;
console.log(shift(justBelow, 0), shift(-justBelow, 0));
console.log(shift(limit, 0), shift(-limit, 0), shift(justAbove, 0), shift(-justAbove, 0));
console.log(shift(Number.MAX_VALUE, 0), shift(-Number.MAX_VALUE, 0));
console.log(shift(1208925819614629443141632, 0), shift(-1208925819614629443141632, 0));
console.log(shift(2147483650, justBelow), shift(2147483650, limit), shift(2147483650, Number.MAX_VALUE));
