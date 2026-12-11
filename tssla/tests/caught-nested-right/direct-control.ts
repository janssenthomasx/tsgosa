function left(fails: boolean): number {
  if (fails) throw 9;
  return 8;
}
function right(value: number): number { return value; }
function inspect(fails: boolean): void {
  let count: number = 1;
  try {
    const result: number = left(fails) + right(count++);
    console.log(result);
  } catch {
    console.log(901);
  }
  console.log(count);
}
inspect(true);
inspect(false);
