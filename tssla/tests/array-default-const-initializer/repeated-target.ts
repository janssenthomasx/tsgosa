function from(n: number): number {
  console.log('default', n);
  if (n === 5) throw 'stop';
  return n + 1;
}
function inspect(input: number[]): void {
  let a = 4, b = 20;
  try {
    const ignored = ([a = from(a), a = from(a), b = from(b)] = input);
    console.log('finished');
  } catch {
    console.log('caught', a, b);
  }
}
inspect([]);
