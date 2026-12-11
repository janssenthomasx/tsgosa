function from(n: number): number { console.log('default', n); return n; }
function inspect(input: { a?: number; b?: number }): void {
  let first = 4, second = 5;
  ({ a: first = from(1), b: second = from(2) } = input);
  console.log(first, second);
}
inspect({a: 0});
inspect({b: 7});
