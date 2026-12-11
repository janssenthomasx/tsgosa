function inspect(value: string): void {
  let count = 0;
  let decomposed = 0;
  let composed = 0;
  let separators = 0;
  let astral = 0;
  let rebuilt = '';
  for (const piece of value) {
    count += 1;
    if (piece === 'e' || piece === '\u0301') decomposed += 1;
    if (piece === 'é') composed += 1;
    if (piece === '\u200d' || piece === '\ufe0f') separators += 1;
    if (piece === '👩' || piece === '🚀') astral += 1;
    rebuilt = rebuilt + piece;
  }
  console.log(count, decomposed, composed, separators, astral, rebuilt === value);
}
inspect('e\u0301é👩\u200d🚀\ufe0f');
