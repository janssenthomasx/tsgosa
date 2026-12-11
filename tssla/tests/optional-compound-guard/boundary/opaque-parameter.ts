type Box = { n?: number | null; word?: string | null };
function show(box: Box): void {
  if (box.n && box.word) console.log('yes');
}
show({ n: 4, word: 'present' });
