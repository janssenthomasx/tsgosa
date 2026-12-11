function fallback(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(input: (number | null | undefined)[]): void {
  let a: number | null | undefined = 4;
  let b: number | null | undefined = 5;
  let c: number | null | undefined = 6;
  try {
    ([a = fallback(1), b = fallback(2), c = fallback(3)] = input);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(a === null, b === undefined, a, b, c);
}
inspect([null, undefined, 10]);
inspect([0, null, 10]);
