type Box = { n?: number; word?: string };
function verify(box: Box): void {
  do { box.n = 0; } while (box.n && box.word);
}
verify({ n: 1, word: 'present' });
