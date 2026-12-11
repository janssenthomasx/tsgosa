type Box = { n?: number | null; word?: string | null };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  const result = box.n && box.word;
  while (result) { console.log(result); break; }
}
verify();
