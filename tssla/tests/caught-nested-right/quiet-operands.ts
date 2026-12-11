function left(value: number, works: boolean): number {
  if (!works) throw 8;
  return value;
}
function inspect(works: boolean): void {
  const outer: number = 7;
  const factor: number = 4;
  try {
    const result: number = outer + (left(-12, works) * factor);
    console.log(result);
  } catch {
    console.log(801);
  }
}
inspect(false);
inspect(true);
