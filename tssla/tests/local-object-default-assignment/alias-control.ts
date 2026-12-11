function from(n: number): number { console.log('default', n); return n; }
function inspect(): void {
  const input: { a?: number; b?: number } = {a: 0};
  const alias = input;
  let first = 4, second = 5;
  ({ a: first = from(1), b: second = from(2) } = input);
  console.log(alias === input, first, second);
}
inspect();
