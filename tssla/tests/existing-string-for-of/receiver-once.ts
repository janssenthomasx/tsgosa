function get(text: string): string {
  console.log('receiver');
  return text;
}
function inspect(): void {
  let text = 'é𐐷中';
  let unit = 'seed';
  let seen = 0;
  for (unit of get(text)) {
    if (unit === 'é') seen += 1;
    if (unit === '𐐷') seen += 10;
    if (unit === '中') seen += 100;
    text = 'rebound';
  }
  console.log(seen, unit, text);
}
inspect();
