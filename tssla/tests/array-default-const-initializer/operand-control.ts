function fallback(n: number): number { console.log('default', n); return n; }
function inspect(input: number[]): void {
  let a = 4, b = 5;
  const observed = (([a = fallback(1), b = fallback(2)] = input) === input);
  console.log('identity', observed, a, b);
}
inspect([]);
inspect([0, 7]);
