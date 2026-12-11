function mark(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(): void {
  const input: { a?: number; b?: number; c?: number } = { a: 0 };
  let first = 4, second = 5, third = 6;
  try {
    ({ a: first = mark(1), b: second = mark(2), c: third = mark(3) } = input);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(first, second, third);
}
inspect();
