function left(fails: boolean): number {
  if (fails) throw 10;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = (left(false) >>> count++) + 9;
    console.log(result, count);
  } catch {}
}
inspect();
