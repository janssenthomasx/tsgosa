function left(fails: boolean): number {
  console.log(601);
  if (fails) throw 6;
  return 9;
}
function inspect(take: boolean, fails: boolean): void {
  let count: number = 0;
  try {
    if (take) {
      const result: number = 3 + (left(fails) >>> count++);
      console.log(602, result);
    }
    console.log(603);
  } catch {
    console.log(604);
  }
  console.log(605, count);
}
inspect(false, true);
inspect(true, true);
inspect(true, false);
