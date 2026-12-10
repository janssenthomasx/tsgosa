function f(x: number[] | undefined | null): void {
  console.log(x instanceof Array);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f([1]);
