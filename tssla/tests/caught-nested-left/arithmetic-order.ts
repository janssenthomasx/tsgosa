function left(value: number, fail: boolean): number {
  console.log(301, value);
  if (fail) throw 71;
  return value;
}
function inspect(fail: boolean): void {
  let count: number = 4;
  try {
    const result: number = (left(20, fail) / count++) + (count);
    console.log(302, result);
  } catch {
    console.log(303);
  }
  console.log(304, count);
}
inspect(true);
inspect(false);
