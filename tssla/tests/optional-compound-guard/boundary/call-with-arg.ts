type Box = { n?: number | null; word?: string | null };
function pick(word: string): string { return word; }
function show(): void {
  const box: Box = { n: 4, word: 'present' };
  if (box.n && pick('yes')) console.log('seen');
}
show();
