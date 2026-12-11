type Data = { a?: number; b?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 99) throw 'not called';
  return n;
}
function inspect(input: Data): void {
  let a = 4, b = 5;
  const peer = input;
  ({a = from(1), b = from(2)} = input);
  console.log(a, b, peer === input);
}
inspect({a: 0});
