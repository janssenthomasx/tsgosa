type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  do {
    console.log(box.n);
    box.n = 0;
  } while (box.n && box.word);
}
verify();
