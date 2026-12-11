function inspect(text: string): void {
  let ch = 'untouched';
  let count = 0;
  for (ch of text) {
    count += 1;
    if (ch === 'é') continue;
    if (ch === '𐐷') break;
    console.log('unexpected next');
  }
  console.log(count, ch === '𐐷', ch);
}
inspect('');
inspect('é𐐷中');
