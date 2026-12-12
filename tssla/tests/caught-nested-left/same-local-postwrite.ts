function left(value: number, fail: boolean): number {
  console.log(101, value);
  if (fail) throw 51;
  return value;
}
function inspect(fail: boolean): void {
  let count: number = 8;
  try {
    const result: number = (left(count, fail) >>> (count = 1)) + count;
    console.log(102, result);
  } catch {
    console.log(103);
  }
  console.log(104, count);
}
inspect(true);
inspect(false);
