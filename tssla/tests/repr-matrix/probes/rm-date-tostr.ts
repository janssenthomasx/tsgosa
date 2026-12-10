function f(x: Date): void {
  console.log(`v=${x}`);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(new Date(0));
