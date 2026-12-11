function missingFirst(): number { console.log('default first'); return 2; }
function missingThird(n: number): number { console.log('default third', n); return n + 4; }
function show([first = missingFirst(), , third = missingThird(first ?? 20)]: (number | null | undefined)[]): void {
  console.log(first, first === null, third, third === null);
}
function flags([first = true, second = first]: (boolean | null | undefined)[]): void {
  console.log(first === null, first, second === null, second);
}
function labels([first = 'hello', second = first]: string[]): void {
  console.log(typeof first, first === '', first, typeof second, second);
}
const short: (number | null | undefined)[] = [];
const nulls: (number | null | undefined)[] = [null, undefined, null];
const holes: (number | null | undefined)[] = [];
holes[2] = 12;
const nullFlags: (boolean | null | undefined)[] = [null];
show(short);
show(nulls);
show(holes);
const emptyFlags: (boolean | null | undefined)[] = [];
const falseFlags: (boolean | null | undefined)[] = [false];
flags(emptyFlags);
flags(falseFlags);
flags(nullFlags);
labels([]);
labels(['', '你好']);
