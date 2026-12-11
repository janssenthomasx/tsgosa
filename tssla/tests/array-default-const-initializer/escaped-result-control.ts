function fallback(n: number): number { console.log('default', n); return n; }
function observe(values: number[]): void { console.log('length', values.length); }
function inspect(input: number[]): void {
  let a = 4, b = 5;
  const result = ([a = fallback(1), b = fallback(2)] = input);
  observe(result);
  console.log(result === input, a, b);
}
inspect([]);
inspect([0, 7]);
