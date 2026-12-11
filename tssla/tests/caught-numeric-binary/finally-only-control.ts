function left(fails: boolean): number {
  if (fails) throw 95;
  return 8;
}
function inspect(): void {
  let count: number = 0;
  try {
    const result: number = left(false) + count++;
    console.log(result);
  } finally {
    console.log(count);
  }
}
inspect();
