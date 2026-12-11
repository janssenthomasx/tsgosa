function inspect(text: string): void {
  for (var unit of text) console.log('var', unit);
}
inspect('ab');
