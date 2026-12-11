type Box = { n?: number | null; word?: string | null };
function key(): 'n' { return 'n'; }
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  while (box[key()] && box.word) { console.log('once'); break; }
}
verify();
