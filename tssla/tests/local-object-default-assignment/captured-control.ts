function from(n: number): number { console.log('default', n); return n; }
function inspect(): void {
  const input: { a?: number; b?: number } = {b: 0};
  let first = 4, second = 5;
  const read = () => first;
  ({ a: first = from(1), b: second = from(2) } = input);
  console.log(read(), second);
}
inspect();
