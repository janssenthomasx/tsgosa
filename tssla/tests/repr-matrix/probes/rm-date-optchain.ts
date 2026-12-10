function f(x: Date): void {
  console.log((x as any)?.length);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(new Date(0));
