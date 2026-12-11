type Box = { n?: number; word?: string };
function run(box: Box): void {
  for (let i = 0; box.n && box.word; i++) { console.log(i); break; }
}
run({ n: 1, word: 'present' });
