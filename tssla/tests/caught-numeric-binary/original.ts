function fail(): number { throw 7; }
function inspect(): void {
  let count: number = 0;
  try {
    fail() >>> count++;
  } catch {}
  console.log(count);
}
inspect();
