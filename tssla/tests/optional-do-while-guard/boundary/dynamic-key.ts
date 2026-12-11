type Box = { n?: number; word?: string };
function key(): 'n' { return 'n'; }
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  do { box.n = 0; } while (box[key()] && box.word);
}
verify();
