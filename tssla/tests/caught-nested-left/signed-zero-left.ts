function left(fail: boolean): number {
  if (fail) throw 81;
  return -0;
}
function inspect(fail: boolean): void {
  let count: number = 0;
  try {
    const result: number = (left(fail) * count++) + (-0);
    console.log(401, 1 / result < 0);
  } catch {
    console.log(402);
  }
  console.log(403, count);
}
inspect(true);
inspect(false);
