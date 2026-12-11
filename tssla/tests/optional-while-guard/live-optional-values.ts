type Box = { n?: number | null; word?: string | null };
let active: Box = { n: 0, word: 'unused' };
let calls = 0;
function clear(): boolean {
  calls += 1;
  active.n = undefined;
  active.word = null;
  return true;
}
function verify(): void {
  const first: Box = { n: 4, word: 'first' };
  active = first;
  while (first.n && clear()) {
    console.log(first.n, first.word, first.n === undefined, first.word === null);
  }
  const second: Box = { n: 5, word: 'second' };
  active = second;
  while (second.n && clear() && second.word) console.log('not reached');
  console.log(second.n ?? 7, second.word ?? 'fallback', calls);
}
verify();
