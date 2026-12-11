function left(fails: boolean): number {
  if (fails) throw 97;
  return 16;
}
function inspect(): void {
  let count: number = 1;
  try {
    try {
      const result: number = left(false) + count++;
      console.log(result, count);
    } catch {}
  } catch {}
}
inspect();
