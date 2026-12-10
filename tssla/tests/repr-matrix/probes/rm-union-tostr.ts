function f(x: number | string): void {
  console.log(`v=${x}`);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(42);
