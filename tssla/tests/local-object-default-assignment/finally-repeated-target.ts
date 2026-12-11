function from(value: number): number {
  console.log('default', value);
  if (value === 2) throw 'stop';
  return value + 8;
}
function inspect(): void {
  const input: { initial?: number; again?: number; final?: number } = {};
  let value = 100, untouched = 200;
  try {
    try {
      ({ initial: value = from(1), again: value = from(2), final: untouched = from(3) } = input);
      console.log('body');
    } finally {
      console.log('finally', value, untouched);
    }
  } catch {
    console.log('caught', value, untouched);
  }
}
inspect();
