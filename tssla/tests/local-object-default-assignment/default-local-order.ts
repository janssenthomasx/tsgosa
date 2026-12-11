function from(n: number): number {
  console.log('default', n);
  return n + 1;
}
function inspect(): void {
  const input: { a?: number; b?: number; c?: number } = {};
  let a = 4, b = 5, c = 6;
  ({ a = from(a), b = a, c = from(b) } = input);
  console.log(a, b, c);
}
inspect();
