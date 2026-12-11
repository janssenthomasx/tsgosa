type Box = { n?: number | null; word?: string | null };
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  const opaque: () => string = () => box.word ?? '';
  if (box.n && opaque()) console.log('yes');
}
show();
