function fail(): number { throw 7; }
function inspect(): void {
  let count: number = 0;
  try {
    const result: number = 9 + (fail() >>> count++);
    console.log(result);
  } catch {}
  console.log(count);
}
inspect();
