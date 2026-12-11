function left(fails: boolean): number {
  if (fails) throw 11;
  return 10;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = 7 * (left(false) + count++);
    console.log(result, count);
  } catch {}
}
inspect();
