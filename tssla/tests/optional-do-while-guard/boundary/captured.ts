type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  const current = (): number | undefined => box.n;
  do { box.n = 0; } while (box.n && box.word);
  console.log(current());
}
verify();
