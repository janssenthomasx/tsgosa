function f(x: number | string | undefined): void {
  console.log(x ?? "FB"); console.log(typeof x);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(42);
