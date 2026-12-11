function left(value: number, fails: boolean): number {
  console.log(401, value);
  if (fails) throw 10;
  return value;
}
function right(value: number): number {
  console.log(402, value);
  return value;
}
function inspect(fails: boolean): void {
  let value: number = 2147483648;
  try {
    const result: number = left(value, fails) >> right(value++);
    console.log(403, result);
  } catch {
    console.log(404);
  }
  console.log(405, value);
}
inspect(true);
inspect(false);
