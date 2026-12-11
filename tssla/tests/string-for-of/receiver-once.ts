function source(word: string): string {
  console.log('source');
  return word;
}
function inspect(): void {
  let text = 'é𐐷中';
  let unit = 'outer';
  let seen = 0;
  for (let unit of source(text)) {
    if (unit === 'é') seen += 1;
    if (unit === '𐐷') seen += 10;
    if (unit === '中') seen += 100;
    unit = 'changed';
    text = 'changed source';
  }
  console.log(seen, unit, text);
  for (const unused of source('')) console.log('not entered', unused);
}
inspect();
