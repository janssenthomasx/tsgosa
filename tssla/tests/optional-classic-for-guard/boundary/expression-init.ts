type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 1, word: 'present' };
  let i = 7;
  for (i = 0; box.n && box.word; i += 1) {
    box.n = 0;
    console.log(i);
  }
}
run();
