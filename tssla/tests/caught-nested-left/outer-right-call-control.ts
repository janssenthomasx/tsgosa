function left(fails: boolean): number {
  if (fails) throw 121;
  return 8;
}
function outer(value: number): number {
  console.log(801, value);
  return value;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = (left(false) >>> count++) + outer(count);
    console.log(802, result, count);
  } catch {}
}
inspect();
