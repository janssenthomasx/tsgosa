const original: number[] = [1, 2], first: number[] = original;
const second = first;
console.log(original === first, first === second, original.length, second.length, original[0], second[1]);
console.log(first.push(3));
console.log(original === second, original.length, first.length, second.length, original[2], second[2]);
console.log(original.push(4, 5, 6, 7, 8, 9));
console.log(original === first, first === second, original.length, first.length, second.length, original[8], second[8]);
export {};
