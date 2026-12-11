function left(): any { return 16; }
function unused(): void { throw 98; }
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = left() >>> count++;
    console.log(result, count);
  } catch {}
}
inspect();
