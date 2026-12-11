const a: number[] = [2];
a.push(4);
const b = a;
console.log(a === b, a.length, b.length, a[1], b[1]);

a[2] = 6;
const c = b;
console.log(a === b, b === c, a.length, b.length, c.length, a[2], b[2], c[2]);

const other: number[] = [];
const buddy = other;
buddy.push(8);
console.log(a !== other, buddy === other, a.length, other.length, a[0], buddy[0], other[0]);
