function from(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(xs: number[]): void {
  try {
    const [a = from(1), b = from(2), c = from(3)] = xs;
    console.log('body', a, b, c);
  } catch {
    console.log('caught');
  }
}
inspect([]);
inspect([0, 0, 0]);
