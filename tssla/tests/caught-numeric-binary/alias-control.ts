function left(fails: boolean): number {
  if (fails) throw 92;
  return 16;
}
function inspect(): void {
  let count: number = 1;
  const alias = left;
  try {
    const result: number = alias(false) >> count++;
    console.log(result, count);
  } catch {}
}
inspect();
