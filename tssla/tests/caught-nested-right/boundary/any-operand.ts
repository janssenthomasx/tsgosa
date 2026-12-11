function left(): any { return 8; }
function unused(): void { throw 16; }
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = 9 + (left() >>> count++);
    console.log(result, count);
  } catch {}
}
inspect();
