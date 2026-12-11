function fallback(n: number): string {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return 'picked';
}
function inspect(input: string[]): void {
  let a = 'first', b = 'middle', c = 'last';
  try {
    const result = ([a = fallback(1), b = fallback(2), c = fallback(3)] = input);
    console.log('identity', result === input);
  } catch {
    console.log('caught');
  }
  console.log(a === '', b, c);
}
inspect(['']);
inspect(['', 'middle present', '']);
