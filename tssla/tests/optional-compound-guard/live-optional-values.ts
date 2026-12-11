type Box = { n?: number | null; word?: string | null };
function reset(box: Box): void {
  box.n = undefined;
  box.word = null;
}
function inBranch(): void {
  const box: Box = { n: 3, word: 'first' };
  if (box.n && box.word) {
    reset(box);
    console.log(box.n, box.word, box.n === undefined, box.word === null);
    console.log(box.n ?? 8, box.word ?? 'fallback');
  }
}
function afterGuard(): void {
  const box: Box = { n: 5, word: 'second' };
  if (box.n && box.word) console.log('passed');
  else return;
  reset(box);
  console.log(box.n, box.word, box.n === undefined, box.word === null);
  console.log(box.n ?? 9, box.word ?? 'fallback');
}
inBranch();
afterGuard();
