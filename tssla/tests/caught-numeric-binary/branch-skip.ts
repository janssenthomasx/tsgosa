function left(fails: boolean): number {
  console.log(601);
  if (fails) throw 6;
  return 9;
}
function inspect(take: boolean, fails: boolean): void {
  let count: number = 0;
  try {
    if (take) {
      const result: number = left(fails) >>> count++;
      console.log(result);
    }
    console.log(602);
  } catch {
    console.log(603);
  }
  console.log(count);
}
inspect(false, true);
inspect(true, true);
inspect(true, false);
