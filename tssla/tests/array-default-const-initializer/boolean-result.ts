function fallback(n: number): boolean {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return true;
}
function inspect(input: boolean[]): void {
  let a = true, b = true, c = false;
  try {
    const result = ([a = fallback(1), b = fallback(2), c = fallback(3)] = input);
    console.log('identity', result === input);
  } catch {
    console.log('caught');
  }
  console.log(a, b, c);
}
inspect([false]);
inspect([false, true, false]);
