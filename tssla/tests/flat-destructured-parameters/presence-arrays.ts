function numbers([first, , third]: number[]): void {
  console.log(typeof first, first === undefined, first ?? 90);
  console.log(typeof third, third === undefined, third?.toString() ?? 'missing');
}
function bits([first, second]: boolean[]): void {
  console.log(typeof first, first === undefined, first ?? true, second === undefined, second ?? true);
}
function words([first, second]: string[]): void {
  console.log(typeof first, first === undefined, first === '', first ?? 'missing', second ?? 'missing');
}
function maybe([first, second, third]: (number | null | undefined)[]): void {
  console.log(first === null, second === undefined, third === undefined, third ?? 100);
}
const numHole: number[] = [];
numHole[2] = 12;
const optional: (number | null | undefined)[] = [null];
numbers([]);
numbers([0]);
numbers(numHole);
numbers([parseInt('not a number'), 0, 5]);
bits([]);
bits([false]);
words([]);
words(['', '你好']);
maybe(optional);
