function left(fails: boolean): number {
  if (fails) throw 161;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    let result: number = (left(false) >>> count++) + count;
    result = result + 3;
    console.log(1201, result, count);
  } catch {}
}
inspect();
