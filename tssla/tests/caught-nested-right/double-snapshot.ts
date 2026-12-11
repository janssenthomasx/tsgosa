function left(value: number, fails: boolean): number {
  console.log(101, value);
  if (fails) throw 7;
  return value;
}
function right(value: number, fails: boolean): number {
  console.log(102, value);
  if (fails) throw 8;
  return 1;
}
function inspect(leftFails: boolean, rightFails: boolean): void {
  let value: number = 8;
  try {
    const result: number = value + (left(value, leftFails) >>> right(value++, rightFails));
    console.log(103, result);
  } catch (payload) {
    console.log(104, payload);
  }
  console.log(105, value);
}
inspect(true, false);
inspect(false, false);
inspect(false, true);
