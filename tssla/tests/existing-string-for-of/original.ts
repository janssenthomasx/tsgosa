function inspect(text: string): void {
  let unit = '';
  let count = 0;
  for (unit of text) count += 1;
  console.log(unit === '𐐷', count);
}
inspect('é𐐷');
