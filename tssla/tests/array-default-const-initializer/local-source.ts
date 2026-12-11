function fallback(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(): void {
  const input: number[] = [0];
  let a = 4, b = 5, c = 6;
  try {
    const result: number[] = ([a = fallback(1), b = fallback(2), c = fallback(3)] = input);
    console.log('result', result === input);
  } catch {
    console.log('caught', a, b, c);
  }
}
inspect();
