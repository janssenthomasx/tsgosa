function fallback(n: number): number { console.log('default', n); return n; }
function inspect(xs: number[]): void {
  let a = 4, b = 5;
  const result = ([a = fallback(1), b = fallback(2)] = xs);
  console.log(result === xs, a, b);
}
inspect([]);
inspect([0, 8]);
