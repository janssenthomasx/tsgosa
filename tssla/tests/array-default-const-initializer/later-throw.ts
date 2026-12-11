function fallback(n: number): number {
  console.log('default', n);
  if (n === 3) throw 'stop';
  return n;
}
function inspect(input: number[]): void {
  let a = 4, b = 5, c = 6, d = 7;
  try {
    try {
      const result = ([a = fallback(1), b = fallback(2), c = fallback(3), d = fallback(4)] = input);
      console.log('result', input === result, result !== input);
    } finally {
      console.log('finally', a, b, c, d);
    }
  } catch {
    console.log('caught', a, b, c, d);
  }
}
inspect([]);
inspect([0, 0, 0, 0]);
