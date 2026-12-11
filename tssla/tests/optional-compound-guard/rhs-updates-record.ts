type Box = { n?: number | null; word?: string | null };
let active: Box = { n: 8, word: 'initial' };
function clearActive(): boolean {
  active.n = undefined;
  active.word = null;
  return true;
}
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  active = box;
  if (box.n && clearActive()) {
    console.log(box.n, box.word, box.n === undefined, box.word === null);
  }
  box.n = 6;
  box.word = 'again';
  if (box.n && clearActive() && box.word) console.log('not reached');
  else console.log(box.n ?? 7, box.word ?? 'fallback');
}
show();
