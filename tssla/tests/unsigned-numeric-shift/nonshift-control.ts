function unchanged(a: number, b: number): void {
  console.log(a >> b, a << b, a & b, a | b, a ^ b, ~a);
  console.log(a + b, a - b, a * b, a / b, a % b);
}
unchanged(12, 2);
unchanged(-11, 2);
