function left(fails: boolean): number {
  if (fails) throw 14;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = 7 + (9 + (left(false) + count++));
    console.log(result, count);
  } catch {}
}
inspect();
