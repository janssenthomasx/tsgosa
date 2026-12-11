type Box = { n?: number; word?: string };
function check(word: string): string { return word; }
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  while (box.n && check('yes')) { console.log('once'); break; }
}
verify();
