type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 2, word: 'present' };
  let read: () => number = (): number => -1;
  for (let i: number = 0; box.n && box.word; i++) {
    if (i === 0) read = (): number => i;
    box.n = (box.n ?? 0) - 1;
  }
  console.log(read());
}
run();
