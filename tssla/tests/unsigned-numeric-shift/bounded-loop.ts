function repeated(): number {
  let result: number = -1;
  for (let i = 0; i < 32768; i++) {
    result >>>= 32;
  }
  return result;
}
console.log(repeated());
