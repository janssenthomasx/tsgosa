type Box = { n?: number | null; word?: string | null };
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  const result = box.n && box.word;
  console.log(result);
}
show();
