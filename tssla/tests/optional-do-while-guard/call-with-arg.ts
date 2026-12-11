type Box = { n?: number; word?: string };
function check(word: string): string { return word; }
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  do { box.n = 0; } while (box.n && check('yes'));
}
verify();
