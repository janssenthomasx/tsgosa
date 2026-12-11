function inspect(text: string): void {
  let ch = 'initial';
  const read = () => ch;
  for (ch of text) console.log('iteration', read());
  console.log('after', read());
}
inspect('ab');
