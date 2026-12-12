function fail(): number {
  console.log(601);
  throw 101;
}
function inspect(enabled: boolean): void {
  let count: number = 2;
  try {
    if (enabled) {
      const result: number = (fail() >>> count++) + count;
      console.log(602, result);
    }
    console.log(603);
  } catch {
    console.log(604);
  }
  console.log(605, count);
}
inspect(false);
inspect(true);
