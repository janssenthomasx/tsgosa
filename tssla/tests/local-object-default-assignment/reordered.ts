function mark(n: number): number {
  console.log('default', n);
  if (n === 3) throw 'stop';
  return n;
}
function inspect(): void {
  const input: { d?: number; b?: number; c?: number; a?: number } = {d: 0};
  let local = 5, another = 6, present = 7, skipped = 8;
  try {
    ({ b: local = mark(1), d: present = mark(2), a: another = mark(3),
       c: skipped = mark(4) } = input);
  } catch {
    console.log('caught');
  }
  console.log(local, another, present, skipped);
}
inspect();
