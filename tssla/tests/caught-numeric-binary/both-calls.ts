function operand(value: number, fails: boolean): number {
  console.log(value);
  if (fails) throw value;
  return value;
}
function inspect(first: boolean, second: boolean): void {
  try {
    const result: number = operand(801, first) >> operand(802, second);
    console.log(result);
  } catch (message) {
    console.log(message);
  }
}
inspect(true, true);
inspect(false, true);
inspect(false, false);
