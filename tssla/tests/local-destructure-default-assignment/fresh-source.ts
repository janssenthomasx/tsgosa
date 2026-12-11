function fallback(n: number): number {
  console.log('fallback', n);
  if (n === 2) throw 'stop';
  return n;
}
function run(): void {
  let a = 4, b = 5, c = 6;
  try {
    ([a = fallback(1), b = fallback(2), c = fallback(3)] = [0]);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(a, b, c);
}
run();
