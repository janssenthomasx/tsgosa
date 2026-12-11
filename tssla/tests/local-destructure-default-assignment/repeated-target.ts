function from(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n + 8;
}
function inspect(xs: number[]): void {
  let a = 100, b = 200;
  try {
    ([a = from(1), a = from(2), b = from(3)] = xs);
  } catch {
    console.log('caught', a, b);
  }
}
inspect([]);
