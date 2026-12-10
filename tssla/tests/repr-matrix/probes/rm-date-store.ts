function f(x: Date): void {
  const box: any[] = [x];
  console.log(typeof box[0]);
  console.log(box[0]);
}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f(new Date(0));
