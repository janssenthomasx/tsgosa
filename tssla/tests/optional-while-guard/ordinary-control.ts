function verify(): void {
  let i: number = 3;
  let k: number = 1;
  while (i && k) {
    i -= 1;
    if (i === 1) continue;
    console.log('while', i);
  }
  do { k += 1; } while (k < 3);
  for (let j = 0; j < 2; j += 1) console.log('for', j);
  console.log(i, k);
}
verify();
