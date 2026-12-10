function f(x: number[]): void {
  console.log((x as any) instanceof Array);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f([1, 2]);
