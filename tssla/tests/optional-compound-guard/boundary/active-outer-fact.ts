type Box = { enabled?: boolean; n?: number | null; word?: string | null };
function show(): void {
  const box: Box = { enabled: true, n: 4, word: 'present' };
  if (box.enabled) {
    if (box.n && box.word) console.log('yes');
  }
}
show();
