function left(fails: boolean): number {
  if (fails) throw 18;
  return 32;
}
function right(value: number): number { return value; }
function param(count: number): void {
  try {
    const result: number = left(false) >> right(count++);
    console.log(result, count);
  } catch {}
}
function captured(): void {
  let count: number = 1;
  const read = (): number => count;
  try {
    const result: number = left(false) >> right(count++);
    console.log(result, read());
  } catch {}
}
param(1);
captured();
