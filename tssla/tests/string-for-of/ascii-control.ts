function inspect(text: string): void {
  let seen = '';
  for (const ch of text) {
    if (ch === '-') continue;
    if (ch === '!') break;
    seen = seen + ch;
  }
  console.log(seen, seen === 'abc');
}
inspect('a-bc!d');
inspect('');
for (const ch of 'ok') console.log(ch);
