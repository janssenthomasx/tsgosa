function from(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(): void {
  const input: { a?: number; b?: number; c?: number } = {a: 0};
  try {
    const { a = from(1), b = from(2), c = from(3) } = input;
    console.log('body', a, b, c);
  } catch {
    console.log('caught');
  }
}
inspect();
