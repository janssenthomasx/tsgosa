function verify(): void {
  let n: number = 3;
  let enabled: number = 1;
  for (let i: number = 0; n && enabled; i += 1) {
    n -= 1;
    if (n === 1) continue;
    console.log('for', n, i);
  }
  do { enabled += 1; } while (enabled < 3);
  console.log(enabled);
}
verify();
