type Box = { active?: boolean; n?: number; word?: string };
function verify(): void {
  const box: Box = { active: true, n: 1, word: 'present' };
  if (box.active) {
    do {
      box.active = false;
      box.n = 0;
    } while (box.n && box.word);
  }
}
verify();
