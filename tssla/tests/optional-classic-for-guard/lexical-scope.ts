type Box = { n?: number; word?: string };
function run(): void {
  const i: number = 40;
  const box: Box = { n: 2, word: 'present' };
  for (let i: number = 1; box.n && box.word; i++) {
    console.log('header', i);
    {
      const i: number = 77;
      console.log('inner', i);
    }
    box.n = (box.n ?? 0) - 1;
  }
  console.log('outside', i);
}
run();
