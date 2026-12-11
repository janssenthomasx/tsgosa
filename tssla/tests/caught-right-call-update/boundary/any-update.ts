function left(fails: boolean): number {
  if (fails) throw 22;
  return 8;
}
function right(value: number): number { return value; }
function inspect(): void {
  let count: any = 1;
  try {
    const result: number = left(false) + right(count++);
    console.log(result, count);
  } catch {}
}
inspect();
