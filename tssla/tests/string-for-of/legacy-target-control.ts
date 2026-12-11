function inspect(text: string): void {
  let unit = '';
  for (unit of text) console.log('assigned', unit);
  for (var old of text) console.log('var value', old);
}
inspect('ab');
