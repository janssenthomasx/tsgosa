function left(fails: boolean): number {
  if (fails) throw 19;
  return 32;
}
function right(value: number): number { return value; }
function inspect(): void {
  let count: number = 1;
  const result: number = left(false) >> right(count++);
  console.log(result, count);
}
inspect();
