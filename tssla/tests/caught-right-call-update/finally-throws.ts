function left(fails: boolean): number {
  console.log(601);
  if (fails) throw 12;
  return 4;
}
function right(value: number, fails: boolean): number {
  console.log(602, value);
  if (fails) throw 13;
  return value;
}
function inspect(a: boolean, b: boolean): void {
  let count: number = 7;
  try {
    count = 8;
    const result: number = left(a) * right(count++, b);
    console.log(603, result);
  } catch (payload) {
    console.log(604, payload);
  } finally {
    console.log(605, count);
  }
}
inspect(true, true);
inspect(false, true);
inspect(false, false);
