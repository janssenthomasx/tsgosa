function invert(n: number): number { return -n; }
const absentNever = invert(parseFloat('not numeric'));
console.log(invert(4), invert(-3.5), invert(Infinity), invert(-Infinity));
console.log(Number.isNaN(absentNever), typeof absentNever, absentNever === undefined);
console.log(3 - 4, 0 - 0, 1 / (0 - (0 * -1)));
