function left(value: number, fails: boolean): number {
  if (fails) throw 9;
  return value;
}
function inspect(fails: boolean): void {
  let count: number = 8;
  try {
    const result: number = left(20, fails) - --count;
    console.log(result);
  } catch {}
  try {
    const result: number = left(6, fails) * count--;
    console.log(result);
  } catch {}
  try {
    const result: number = left(42, fails) / ++count;
    console.log(result);
  } catch {}
  console.log(count);
}
inspect(true);
inspect(false);
