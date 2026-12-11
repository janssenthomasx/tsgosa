type Box = { n?: number; word?: string; active?: boolean };
function run(): void {
  const box: Box = { n: 1, word: 'present', active: true };
  if (box.active) {
    for (let i = 0; box.n && box.word; i++) { console.log(i); break; }
  }
}
run();
