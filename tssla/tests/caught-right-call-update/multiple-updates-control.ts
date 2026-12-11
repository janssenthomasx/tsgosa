function left(fails: boolean): number {
  if (fails) throw 15;
  return 8;
}
function right(first: number, second: number): number {
  console.log(first, second);
  return first + second;
}
function inspect(): void {
  let count: number = 4;
  try {
    const result: number = left(false) + right(count++, count++);
    console.log(result, count);
  } catch {}
}
inspect();
