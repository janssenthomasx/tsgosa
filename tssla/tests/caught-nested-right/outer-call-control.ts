function outer(value: number): number {
  console.log(1011, value);
  return value;
}
function left(fails: boolean): number {
  if (fails) throw 12;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = outer(7) + (left(false) + count++);
    console.log(result, count);
  } catch {}
}
inspect();
