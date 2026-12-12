function left(fail: boolean): number {
  if (fail) throw 111;
  return 8;
}
function inspect(fail: boolean): void {
  let count: number = 1;
  try {
    count = 3;
    const result: number = (left(fail) >>> count++) + count;
    console.log(701, result);
  } catch {
    console.log(702, count);
  } finally {
    console.log(703, count);
  }
  console.log(704, count);
}
inspect(true);
inspect(false);
