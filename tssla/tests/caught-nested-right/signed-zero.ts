function left(fails: boolean): number {
  if (fails) throw 8;
  return -0;
}
function inspect(fails: boolean): void {
  let count: number = 0;
  try {
    const result: number = -0 + (left(fails) * count++);
    console.log(1 / result < 0);
  } catch {
    console.log(301);
  }
  console.log(302, count);
}
inspect(true);
inspect(false);
