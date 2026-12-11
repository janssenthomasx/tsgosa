function left(value: number): number {
  console.log(401);
  return value;
}
function inspect(): void {
  let count: number = 2147483648;
  try {
    const result: number = left(count) >> count++;
    console.log(result, count);
  } catch {
    console.log(402);
  }
}
function unused(): void { throw 9; }
inspect();
