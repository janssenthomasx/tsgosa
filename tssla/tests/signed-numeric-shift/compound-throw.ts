function count(fails: boolean): number {
  console.log(301);
  if (fails) throw 7;
  return 32;
}
function inspect(fails: boolean): void {
  let value: number = 2147483650;
  try {
    const result = (value >>= count(fails));
    console.log(result);
  } catch {
    console.log(302);
  }
  console.log(value);
}
inspect(true);
inspect(false);
