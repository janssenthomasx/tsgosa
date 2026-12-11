type Data = { a?: number; b?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 99) throw 'not called';
  return n;
}
function inspect(input: Data, supplied: number): void {
  let a = 4, b = supplied;
  ({a = from(1), b = from(2)} = input);
  console.log(a, b, supplied);
}
inspect({a: 0}, 42);
