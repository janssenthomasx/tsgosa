function left(fails: boolean): number {
  console.log(501);
  if (fails) throw 11;
  return 4;
}
function right(value: number): number {
  console.log(502, value);
  return value;
}
function inspect(take: boolean, fails: boolean): void {
  let count: number = 0;
  try {
    if (take) {
      const result: number = left(fails) + right(count++);
      console.log(503, result);
    }
    console.log(504);
  } catch {
    console.log(505);
  }
  console.log(506, count);
}
inspect(false, true);
inspect(true, true);
inspect(true, false);
