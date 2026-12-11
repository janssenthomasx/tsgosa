function show(word: string): void {
  let n = 0;
  for (const ch of word) {
    n += 1;
    if (ch === '𐐷') { console.log('astral'); continue; }
    console.log(ch);
  }
  console.log('count', n);
}
show('');
show('aé𐐷中é');
