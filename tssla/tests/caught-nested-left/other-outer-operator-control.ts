function left(fails: boolean): number {
  if (fails) throw 141;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = (left(false) >>> count++) - count;
    console.log(1001, result, count);
  } catch {}
}
inspect();
