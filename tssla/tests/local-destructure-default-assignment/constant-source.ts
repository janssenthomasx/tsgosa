function fallback(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(): void {
  const source: number[] = [0];
  let first = 4, second = 5, third = 6;
  try {
    ([first = fallback(1), second = fallback(2), third = fallback(3)] = source);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(first, second, third);
}
inspect();
