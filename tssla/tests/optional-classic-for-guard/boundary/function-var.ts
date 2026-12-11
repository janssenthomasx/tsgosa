type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 1, word: 'present' };
  for (var i: number = 0; box.n && box.word; i++) { box.n = 0; }
  console.log(i);
}
run();
