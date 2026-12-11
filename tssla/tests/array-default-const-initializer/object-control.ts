function fallback(n: number): number { console.log('default', n); return n; }
function inspect(): void {
  const input: { a?: number; b?: number } = { a: 0 };
  let first = 4, second = 5;
  const result = ({ a: first = fallback(1), b: second = fallback(2) } = input);
  console.log(result === input, first, second);
}
inspect();
