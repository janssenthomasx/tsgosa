function left(value: number, fails: boolean): number {
  if (fails) throw 16;
  return value;
}
function right(value: number): number { return value; }
function inspect(): void {
  let a: number = 1;
  let b: number = 2;
  try {
    const withLeftUpdate: number = left(a++, false) + right(b++);
    const withRightAssignment: number = left(a, false) + right(b = 6);
    console.log(withLeftUpdate, withRightAssignment, a, b);
  } catch {}
}
inspect();
