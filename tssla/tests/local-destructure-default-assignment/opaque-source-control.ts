function from(n: number): number {
  console.log('default', n);
  return n;
}
function inspect(xs: number[]): void {
  let a = 0, b = 5;
  ([a = from(4), b = from(3)] = xs);
  console.log(a, b);
}
const ordinary: number[] = [0];
inspect(ordinary);
