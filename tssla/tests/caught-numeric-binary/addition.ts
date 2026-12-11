function left(fails: boolean): number {
  console.log(101);
  if (fails) throw 7;
  return 8;
}
function test(fails: boolean): void {
  let effects: number = 4;
  try {
    const result: number = left(fails) + effects++;
    console.log(result);
  } catch {
    console.log(102);
  }
  console.log(effects);
}
test(true);
test(false);
