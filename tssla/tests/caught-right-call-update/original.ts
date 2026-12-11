function fail(): number { throw 7; }
function right(value: number): number { return value; }
function inspect(): void {
  let count: number = 0;
  try {
    const result: number = fail() + right(count++);
    console.log(result);
  } catch {}
  console.log(count);
}
inspect();
