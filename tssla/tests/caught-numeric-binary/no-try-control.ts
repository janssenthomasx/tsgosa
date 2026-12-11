function left(fails: boolean): number {
  if (fails) throw 96;
  return 16;
}
function inspect(): void {
  let count: number = 1;
  const result: number = left(false) >>> count++;
  console.log(result, count);
}
inspect();
