function left(value: number, fails: boolean): number {
  if (fails) throw 7;
  return value;
}
function inspect(fails: boolean): void {
  let value: number = 2147483648;
  try {
    const result: number = left(value, fails) >> (value = 32);
    console.log(result);
  } catch {
    console.log(302);
  }
  console.log(value);
}
inspect(true);
inspect(false);
