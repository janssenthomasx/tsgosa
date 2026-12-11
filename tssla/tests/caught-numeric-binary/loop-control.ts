function left(fails: boolean): number {
  if (fails) throw 94;
  return 16;
}
function inspect(): void {
  let count: number = 1;
  for (let i = 0; i < 2; i++) {
    try {
      const result: number = left(false) >> count++;
      console.log(result, count);
    } catch {}
  }
}
inspect();
