function left(fail: boolean): number {
  console.log(201);
  if (fail) throw 61;
  return 8;
}
function right(value: number, fail: boolean): number {
  console.log(202, value);
  if (fail) throw 62;
  return value;
}
function inspect(leftFails: boolean, rightFails: boolean): void {
  let count: number = 1;
  try {
    const result: number = (left(leftFails) >>> right(count++, rightFails)) + count;
    console.log(203, result);
  } catch {
    console.log(204);
  }
  console.log(205, count);
}
inspect(true, false);
inspect(false, true);
inspect(false, false);
