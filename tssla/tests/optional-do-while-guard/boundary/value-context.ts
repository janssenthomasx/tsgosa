type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  const value = box.n && box.word;
  do { console.log(value); break; } while (value);
}
verify();
