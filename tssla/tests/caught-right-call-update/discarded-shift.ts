function left(fails: boolean): number {
  console.log(201);
  if (fails) throw 7;
  return 2147483648;
}
function right(count: number): number {
  console.log(202, count);
  return count;
}
function inspect(fails: boolean): void {
  let count: number = 0;
  try {
    left(fails) >>> right(++count);
    console.log(203);
  } catch {
    console.log(204);
  }
  console.log(205, count);
}
inspect(true);
inspect(false);
