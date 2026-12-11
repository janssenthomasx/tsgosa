function repeated(): number {
  let value: number = 2147483648;
  for (let i = 0; i < 32768; i++) value >>= 32;
  return value;
}
console.log(repeated());
