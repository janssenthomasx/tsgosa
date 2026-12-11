let reads = 0;
function alternative(): boolean { reads += 1; return false; }
type Box = { n?: number | null; word?: string };
function verify(): void {
  const box: Box = { n: 2, word: 'ready' };
  for (; box.n || (box.word && alternative()); box.n = null) {
    console.log('body', box.n);
  }
  console.log(box.n === null, reads);
}
verify();
