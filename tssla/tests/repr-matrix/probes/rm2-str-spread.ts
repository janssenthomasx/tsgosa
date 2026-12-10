function f(x: string): void {
  console.log({ ...x });
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f("hi");
