function from(n: number): number {
  console.log('default', n);
  return n;
}
function inspect(xs: number[]): void {
  let a = 0, b = 8;
  const read = () => a;
  ([a = from(4), b = from(3)] = xs);
  console.log(read(), b);
}
inspect([]);
inspect([8, 9]);
