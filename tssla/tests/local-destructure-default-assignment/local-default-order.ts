function from(n: number): number {
  console.log('default', n);
  return n + 1;
}
function inspect(xs: number[]): void {
  let a = 4, b = 5, c = 6;
  ([a = from(a), , b = a, c = from(b)] = xs);
  console.log(a, b, c);
}
inspect([]);
inspect([0, 9, 8, 7]);
