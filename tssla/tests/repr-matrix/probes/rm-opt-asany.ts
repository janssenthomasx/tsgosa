function f(x: number | undefined | null): void {
  const a: any = x; console.log(typeof a); console.log(a);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(7);
