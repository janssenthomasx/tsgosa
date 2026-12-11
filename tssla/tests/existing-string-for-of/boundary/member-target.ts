function inspect(word: string): void {
  const state = {unit: ''};
  for (state.unit of word) console.log(state.unit);
}
inspect('é');
