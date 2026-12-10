function f(x: number | undefined): void {
  console.log(x ?? "FB");
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(42);
