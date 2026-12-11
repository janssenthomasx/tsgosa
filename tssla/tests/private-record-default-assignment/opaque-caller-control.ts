type Data = { a?: number; b?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 99) throw 'not called';
  return n;
}
function inspect(input: Data): void {
  let a = 4, b = 5;
  ({a = from(1), b = from(2)} = input);
  console.log(a, b);
}
const opaque: Data = {a: 0};
inspect(opaque);
inspect({b: 19});
