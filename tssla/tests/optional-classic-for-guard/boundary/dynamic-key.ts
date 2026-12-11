type Box = { n?: number; word?: string };
function key(): 'n' { return 'n'; }
function run(): void {
  const box: Box = { n: 1, word: 'present' };
  for (let i = 0; box[key()] && box.word; i++) { console.log(i); break; }
}
run();
