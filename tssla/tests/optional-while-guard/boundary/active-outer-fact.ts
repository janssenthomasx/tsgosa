type Box = { n?: number; word?: string; outer?: boolean };
function verify(): void {
  const box: Box = { n: 1, word: 'present', outer: true };
  if (box.outer) {
    while (box.n && box.word) { console.log('once'); break; }
  }
}
verify();
