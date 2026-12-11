type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  const current = (): number | undefined => box.n;
  while (box.n && box.word) { console.log('once'); break; }
  console.log(current());
}
verify();
