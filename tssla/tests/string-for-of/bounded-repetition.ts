function inspect(text: string): void {
  let count = 0;
  let sum = 0;
  for (const unit of text) {
    count += 1;
    if (unit === 'a') sum += 1;
    if (unit === 'é') sum += 2;
    if (unit === '中') sum += 4;
    if (unit === '𐐷') sum += 8;
  }
  console.log(count, sum);
}
inspect('aé中𐐷'.repeat(8192));
