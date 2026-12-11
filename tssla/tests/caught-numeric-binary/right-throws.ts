function left(value: number): number {
  console.log(201);
  return value;
}
function right(fails: boolean): number {
  console.log(202);
  if (fails) throw 8;
  return 32;
}
function inspect(fails: boolean): void {
  try {
    const result: number = left(2147483648) >> right(fails);
    console.log(result);
  } catch {
    console.log(203);
  }
}
inspect(true);
inspect(false);
