const numbers: (number | undefined | null)[] = [undefined, 0, null, NaN, -0, 4];
const flags: (boolean | undefined | null)[] = [false, undefined, true, null, false];
const words: (string | undefined | null)[] = [null, 'null', undefined, 'undefined', '', '雪'];
console.log(numbers.join('|'));
console.log(flags.join('|'));
console.log(words.join('|'));
