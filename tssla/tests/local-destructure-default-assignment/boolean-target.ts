function fallback(n: number): boolean {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return true;
}
function inspect(xs: boolean[]): void {
  let a = true, b = false, c = true;
  try {
    ([a = fallback(1), b = fallback(2), c = fallback(3)] = xs);
  } catch {
    console.log('caught');
  }
  console.log(a, b, c);
}
inspect([false]);
inspect([false, true, false]);
