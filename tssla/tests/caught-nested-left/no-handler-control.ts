function left(fails: boolean): number {
  if (fails) throw 171;
  return 8;
}
function inspect(): void {
  let count: number = 1;
  try {
    const result: number = (left(false) >>> count++) + count;
    console.log(1301, result, count);
  } finally {
    console.log(1302, count);
  }
}
inspect();
