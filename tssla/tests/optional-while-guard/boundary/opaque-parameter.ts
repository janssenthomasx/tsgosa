type Box = { n?: number | null; word?: string | null };
function verify(box: Box): void {
  while (box.n && box.word) { console.log('once'); break; }
}
verify({ n: 1, word: 'present' });
