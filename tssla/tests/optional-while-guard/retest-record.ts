type Box = { n?: number | null; word?: string | null };
function show(): void {
  const box: Box = { n: 3, word: 'present' };
  while (box.n && box.word) {
    console.log(box.n, box.word);
    box.n = (box.n ?? 0) - 1;
  }
  console.log('stop', box.n, box.word);
}
show();
