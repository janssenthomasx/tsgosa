function left(fails: boolean): number {
  if (fails) throw 15;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  const uncaught: number = 6 + (left(false) + count++);
  try {
    let mutable: number = 7 + (left(false) + count++);
    console.log(uncaught, mutable, count);
  } catch {}
}
inspect();
