function fallback(n: number): number { return n; }
function inspect(input: (number | null | undefined)[]): void {
  let a: number | null | undefined = 4;
  let b: number | null | undefined = 5;
  const result = ([a = fallback(1), b = fallback(2)] = input);
  console.log(result === input, a, b);
}
inspect([null, undefined]);
