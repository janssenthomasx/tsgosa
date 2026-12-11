console.log(8 + 1 >> 2 + 1);
console.log(3 * 4 >> 1, 9 >> 1 + 1, 1 << 3 >> 1);
console.log(4294967297 >> 0 + 1, 2147483648 >> 0 < 0, 4294967295 >> 0 === -1);

function precedence(): void {
  let value: number = 2147483648;
  console.log((value >>= 31 + 1) === -2147483648, value);
}
precedence();
