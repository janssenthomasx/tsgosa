type Box = { n?: number | null; word?: string | null };
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  const current = (): number | null | undefined => box.n;
  if (box.n && box.word) console.log('yes');
  console.log(current());
}
show();
