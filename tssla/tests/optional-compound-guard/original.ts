type Box = { count?: number | null; word?: string | null };
function show(): void {
  const box: Box = { count: 4, word: 'present' };
  if (box.count && box.word) {
    const previous = box.count;
    const resetCount = (box['count'] &&= undefined);
    const resetWord = (box['word'] &&= null);
    console.log(previous, resetCount === undefined, resetWord === null);
    console.log(box.count, box.word);
    console.log(box.count === undefined, box.word === null);
    console.log(box['count'] === undefined, box['word'] === null);
    console.log(box.count ?? 6, box.word ?? 'fallback');
  }
  const plain = box['word'] ?? 'before ordinary write';
  console.log(plain);
  box['word'] = 'after ordinary write';
  console.log(box.word, box['word']);
}
show();
