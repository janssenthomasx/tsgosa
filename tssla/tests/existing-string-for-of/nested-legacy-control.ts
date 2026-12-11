function inspect(text: string): void {
  let unit = 'seed';
  for (let i = 0; i < 1; i += 1) {
    for (unit of text) console.log('nested', unit);
  }
  console.log('after', unit);
}
inspect('ab');
