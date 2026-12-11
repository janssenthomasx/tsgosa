function left(fails: boolean): number {
  if (fails) throw 17;
  return 32;
}
function right(value: number): number { return value; }
function inspect(): void {
  let count: number = 1;
  const invoke = right;
  try {
    const result: number = left(false) >> invoke(count++);
    console.log(result, count);
  } catch {}
}
inspect();
