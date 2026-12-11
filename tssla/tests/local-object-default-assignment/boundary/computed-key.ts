function from(n: number): number { console.log('default', n); return n; }
function inspect(): void {
  const input: { a?: number } = {};
  let first = 4;
  ({ ['a']: first = from(1) } = input);
  console.log(first);
}
inspect();
