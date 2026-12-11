function left(fails: boolean): number {
  if (fails) throw 73;
  return 4;
}
function inspect(fails: boolean): void {
  let count: number = 0;
  try {
    count = 5;
    const result: number = 2 + (left(fails) + count++);
    console.log(result);
  } catch (message) {
    console.log(message);
  } finally {
    console.log(701, count);
  }
}
inspect(true);
inspect(false);
