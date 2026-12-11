function fallback(n: number): number {
  console.log('default', n);
  if (n === 1) throw 'stop';
  return n;
}
function inspect(input: number[]): void {
  let a = 10, b = 20, c = 30;
  try {
    const result = ([a = fallback(1), b = fallback(2), c = fallback(3)] = input);
    console.log('not committed on throw', result === input);
  } catch {
    console.log('caught', a, b, c);
  }
}
inspect([]);
inspect([0, 0, 0]);
