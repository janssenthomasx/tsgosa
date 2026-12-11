function fallback(n: number): number { console.log('default', n); return n; }
function inspect(input: number[]): void {
  let a = 4, b = 5;
  const result = ([a = fallback(1), b = fallback(2)] = input);
  const read = () => result === input;
  console.log(read(), a, b);
}
inspect([]);
inspect([0, 7]);
