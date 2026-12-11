function left(fails: boolean): number {
  if (fails) throw 5;
  return 8;
}
function inspect(fails: boolean): void {
  let count: number = 0;
  try {
    const result: number = left(fails) >> ++count;
    console.log(result);
  } catch {
    console.log(501);
  }
  console.log(count);
}
inspect(true);
inspect(false);
