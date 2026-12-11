function left(down: boolean): number {
  if (down) throw 8;
  return 10;
}
function right(value: number): number { return value; }
function inspect(fails: boolean): void {
  let count: number = 3;
  try {
    const a: number = left(fails) + right(count--);
    console.log(a);
  } catch {}
  console.log(count);
  try {
    const b: number = left(fails) - right(--count);
    console.log(b);
  } catch {}
  console.log(count);
}
inspect(true);
inspect(false);
