type Box = { n?: number | null; word?: string | null };
let active: Box = { n: 0, word: 'unused' };
let guards = 0;
function yes(): boolean { guards += 1; return true; }
function reset(): number {
  active.n = undefined;
  active.word = null;
  return 0;
}
function verify(): void {
  const box: Box = { n: 4, word: 'present' };
  active = box;
  for (; box.n && (yes() && box.word); reset()) {
    console.log('body', box.n, box.word);
  }
  console.log(box.n, box.word, box.n === undefined, box.word === null, guards);
}
verify();
