function fallback(n: number): number { return n; }
function inspect(input: number[]): void {
  let a = 4, b = 5;
  const result = ([a = fallback(1), b = fallback(2)] = input), after = a + b;
  console.log(result === input, a, b, after);
}
inspect([]);
inspect([0, 7]);
