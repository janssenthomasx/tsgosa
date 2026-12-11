function left(fails: boolean): number {
  if (fails) throw 14;
  return 16;
}
function right(value: number): number {
  console.log(701, value);
  return value;
}
function inspect(fails: boolean): void {
  const value: number = 2;
  try {
    const result: number = left(fails) >> right(value);
    console.log(result);
  } catch {
    console.log(702);
  }
}
inspect(true);
inspect(false);
