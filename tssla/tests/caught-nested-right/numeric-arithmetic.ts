function left(value: number, fails: boolean): number {
  if (fails) throw 5;
  return value;
}
function inspect(fails: boolean): void {
  let count: number = 4;
  try {
    const result: number = 2 + (left(20, fails) - --count);
    console.log(401, result);
  } catch {}
  console.log(402, count);
  try {
    const result: number = 6 + (left(24, fails) / count++);
    console.log(403, result);
  } catch {}
  console.log(404, count);
}
inspect(true);
inspect(false);
