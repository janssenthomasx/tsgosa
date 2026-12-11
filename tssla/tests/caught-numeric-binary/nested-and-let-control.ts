function left(fails: boolean): number {
  if (fails) throw 93;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const nested: number = 7 + (left(false) + count++);
    let mutable: number = left(false) + count++;
    console.log(nested, mutable, count);
  } catch {}
}
inspect();
