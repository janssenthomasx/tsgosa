type Data = { a?: number; b?: number; c?: number; d?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(input: Data): void {
  let a = 5, b = 6, c = 7, d = 8;
  try {
    ({d = from(4), a = from(1), b = from(2), c = from(3)} = input);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(a, b, c, d);
}
inspect({c: 30, a: 10, d: 40});
inspect({d: 41, c: 31, b: 21, a: 11});
