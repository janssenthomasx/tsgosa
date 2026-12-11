type Data = { one?: number; two?: number; three?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 1) throw 'first';
  return n;
}
function inspect(input: Data): void {
  let a = 10, b = 20, c = 30;
  try {
    ({one: a = from(1), two: b = from(2), three: c = from(3)} = input);
    console.log('body');
  } catch {
    console.log('caught', a, b, c);
  }
}
inspect({});
