type Box = { remaining?: number; ready?: string };
function run(): number {
  const box: Box = { remaining: 32768, ready: 'go' };
  let last: number = 0;
  for (let i: number = 1; box.remaining && box.ready; i++) {
    box.remaining = (box.remaining ?? 0) - 1;
    last = i;
  }
  return last;
}
console.log(run());
