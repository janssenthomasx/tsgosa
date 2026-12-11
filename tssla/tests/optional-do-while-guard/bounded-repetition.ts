type Box = { remaining?: number; ready?: string };
function run(): number {
  const box: Box = { remaining: 32768, ready: 'go' };
  let steps: number = 0;
  do {
    box.remaining = (box.remaining ?? 0) - 1;
    steps += 1;
  } while (box.remaining && box.ready);
  return steps;
}
console.log(run());
