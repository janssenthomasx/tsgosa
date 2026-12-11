function left(fails: boolean): number {
  if (fails) throw 20;
  return 32;
}
function right(...values: number[]): number { return values[0]; }
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = left(false) >> right(count++);
    console.log(result, count);
  } catch {}
}
inspect();
