function left(fails: boolean): number {
  console.log(201);
  if (fails) throw 9;
  return 16;
}
function inspect(fails: boolean): void {
  let count: number = 0;
  try {
    9 + (left(fails) >> ++count);
    console.log(202);
  } catch {
    console.log(203);
  }
  console.log(204, count);
}
inspect(true);
inspect(false);
