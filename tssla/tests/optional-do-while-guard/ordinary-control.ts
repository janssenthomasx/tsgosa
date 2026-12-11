function run(): void {
  let n: number = 3;
  let enabled: number = 1;
  do {
    n -= 1;
    if (n === 1) continue;
    console.log(n);
  } while (n && enabled);
  for (let k = 0; k < 2; k += 1) console.log(k);
}
run();
