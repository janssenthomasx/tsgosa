type Box = { count?: number | null; word?: string | null };
function show(): void {
  const box: Box = { count: 4, word: 'present' };
  if (box.count) {
    const previous: number = box.count;
    const reset = (box['count'] &&= undefined);
    console.log(previous, reset === undefined);
    console.log(box.count, box.count === undefined, box['count'] === undefined);
    console.log(box.count ?? 6);
  }
  if (box.word) {
    const reset = (box['word'] &&= null);
    console.log(reset === null, box.word, box.word === null, box['word'] === null);
    console.log(box.word ?? 'fallback');
  }
  const plain = box['word'] ?? 'before ordinary write';
  console.log(plain);
  box['word'] = 'after ordinary write';
  console.log(box.word, box['word']);
}
show();
