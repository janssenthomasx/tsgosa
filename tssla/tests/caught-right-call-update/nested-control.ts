function left(fails: boolean): number {
  if (fails) throw 21;
  return 8;
}
function right(value: number): number { return value; }
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = 7 + (left(false) + right(count++));
    console.log(result, count);
  } catch {}
}
inspect();
