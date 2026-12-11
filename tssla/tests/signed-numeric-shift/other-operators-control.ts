function unchanged(a: number, b: number): void {
  console.log(a >>> b, a << b, a & b, a | b, a ^ b, ~a);
  console.log(a + b, a - b, a * b, a / b, a % b);
}
unchanged(12, 2);
unchanged(-11, 2);
console.log(-1 >>> 0, 4294967297 >>> 0, 9 >>> 32);
