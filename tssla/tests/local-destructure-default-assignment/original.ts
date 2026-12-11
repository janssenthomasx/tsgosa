function mark(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(xs: number[]): void {
  let first = 4, second = 5, third = 6;
  try {
    ([first = mark(1), second = mark(2), third = mark(3)] = xs);
    console.log('body');
  } catch (err) {
    console.log('caught');
  }
  console.log(first, second, third);
}
inspect([]);
inspect([0, 0, 0]);
