function fail(): number { throw 7; }
function inspect(): void {
  let count: number = 0;
  try {
    const result: number = (fail() >>> count++) + 9;
    console.log(result);
  } catch {}
  console.log(count);
}
inspect();
