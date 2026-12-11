function fallback(n: number): number { return n; }
function inspect(input: number[]): void {
  let a = 4, b = 5;
  let result = ([a = fallback(1), b = fallback(2)] = input);
  console.log('identity', result === input, a, b);
  result = [9];
  console.log('detached', result === input);
}
inspect([]);
inspect([0, 7]);
