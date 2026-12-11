function fallback(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(xs: number[]): void {
  let a = 4, b = 5, c = 6;
  try {
    try {
      ([a = fallback(1), b = fallback(2), c = fallback(3)] = xs);
      console.log('body');
    } finally {
      console.log('finally', a, b, c);
    }
  } catch {
    console.log('caught', a, b, c);
  }
}
inspect([]);
