function left(value: number, fails: boolean): number {
  console.log(101, value);
  if (fails) throw 17;
  return value;
}
function right(before: number, oldValue: number, after: number, fails: boolean): number {
  console.log(102, before, oldValue, after);
  if (fails) throw 18;
  return 10;
}
function inspect(first: boolean, second: boolean): void {
  let count: number = 4;
  try {
    const result: number = left(count, first) + right(count, count++, count, second);
    console.log(103, result);
  } catch (value) {
    console.log(104, value);
  }
  console.log(105, count);
}
inspect(true, false);
inspect(false, false);
inspect(false, true);
