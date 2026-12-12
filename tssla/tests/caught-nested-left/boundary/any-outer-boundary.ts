function left(fails: boolean): number {
  if (fails) throw 181;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  const other: any = 3;
  try {
    const result: number = (left(false) >>> count++) + other;
    console.log(result);
  } catch {}
}
inspect();
