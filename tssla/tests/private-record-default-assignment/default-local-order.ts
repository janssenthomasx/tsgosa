type Data = { a?: number; b?: number; c?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 90) throw 'unused';
  return n + 1;
}
function inspect(input: Data): void {
  let a = 4, b = 5, c = 6;
  ({ a = from(a), b = a, c = from(b) } = input);
  console.log(a, b, c);
}
inspect({});
inspect({c: 0, b: -4, a: 12});
