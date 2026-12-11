function rhs(fails: boolean): number {
  if (fails) throw 91;
  return 2;
}
function inspect(fails: boolean): void {
  const left: number = 8;
  try {
    const result: number = left + rhs(fails);
    console.log(result);
  } catch {
    console.log(901);
  }
}
inspect(false);
inspect(true);
