function from(n: number): number {
  console.log('default', n);
  if (n === 1) throw 'early throw';
  return n;
}
function inspect(): void {
  let a = 10, b = 20, c = 30;
  try {
    ([a = from(1), b = from(2), c = from(3)] = []);
    console.log('after write');
  } catch {
    console.log('caught', a, b, c);
  }
}
inspect();
