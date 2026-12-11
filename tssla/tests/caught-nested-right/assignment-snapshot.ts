function left(value: number, fails: boolean): number {
  console.log(501, value);
  if (fails) throw 7;
  return value;
}
function inspect(fails: boolean): void {
  let count: number = 8;
  try {
    const result: number = count + (left(count, fails) >>> (count = 1));
    console.log(502, result);
  } catch {
    console.log(503);
  }
  console.log(504, count);
}
inspect(true);
inspect(false);
