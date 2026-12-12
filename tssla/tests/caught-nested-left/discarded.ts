function fail(): number { throw 91; }
function inspect(): void {
  let count: number = 3;
  try {
    ((fail() + ++count) + 4);
    console.log(501);
  } catch {
    console.log(502, count);
  }
  console.log(503, count);
}
inspect();
