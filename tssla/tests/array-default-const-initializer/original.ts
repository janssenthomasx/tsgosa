function fallback(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(input: number[]): void {
  let first = 4, second = 5, third = 6;
  try {
    const result = ([first = fallback(1), second = fallback(2), third = fallback(3)] = input);
    console.log('result', result === input);
  } catch {
    console.log('caught');
  }
  console.log(first, second, third);
}
inspect([]);
inspect([0, 0, 0]);
