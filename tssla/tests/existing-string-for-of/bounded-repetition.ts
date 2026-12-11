function inspect(text: string): void {
  let unit = 'seed';
  let count = 0;
  let score = 0;
  for (unit of text) {
    count += 1;
    if (unit === 'A') score += 1;
    if (unit === 'é') score += 2;
    if (unit === '中') score += 4;
    if (unit === '𐐷') score += 8;
  }
  console.log(count, score, unit === '𐐷');
}
inspect('Aé中𐐷'.repeat(8192));
