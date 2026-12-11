type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  for (; box.n && box.word; box.n = 0) console.log(box.word);
}
verify();
