function left(value: number, works: boolean): number {
  if (!works) throw 8;
  return value;
}
function inspect(works: boolean): void {
  const divisor: number = 7;
  try {
    const result: number = left(-14, works) / divisor;
    console.log(result);
  } catch {
    console.log(751);
  }
  try {
    const result: number = left(12, works) * -3;
    console.log(result);
  } catch {
    console.log(752);
  }
}
inspect(false);
inspect(true);
