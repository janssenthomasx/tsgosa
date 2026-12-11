type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 1, word: 'present' };
  const value = box.n && box.word;
  for (; value;) { console.log(value); break; }
}
run();
