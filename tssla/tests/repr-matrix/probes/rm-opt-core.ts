function f(x: number | undefined | null): void {
  console.log(x === undefined);
  console.log(x === null);
  console.log(x == null);
  console.log(typeof x);
  console.log(!x);
  console.log(x);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(7);
