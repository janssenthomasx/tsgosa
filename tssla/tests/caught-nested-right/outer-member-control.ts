function left(fails: boolean): number {
  if (fails) throw 13;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  const fixed: { number: number } = { number: 7 };
  try {
    const result: number = fixed.number + (left(false) + count++);
    console.log(result, count);
  } catch {}
}
inspect();
