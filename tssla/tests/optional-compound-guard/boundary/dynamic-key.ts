type Box = { n?: number | null; word?: string | null };
function key(): 'n' { return 'n'; }
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  if (box[key()] && box.word) console.log('yes');
}
show();
