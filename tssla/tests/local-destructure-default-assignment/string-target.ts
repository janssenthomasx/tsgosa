function fallback(n: number): string {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return 'chosen';
}
function inspect(xs: string[]): void {
  let a = 'old-a', b = 'old-b', c = 'old-c';
  try {
    ([a = fallback(1), b = fallback(2), c = fallback(3)] = xs);
  } catch {
    console.log('caught');
  }
  console.log(a, b, c);
}
inspect(['']);
inspect(['', 'present', '']);
