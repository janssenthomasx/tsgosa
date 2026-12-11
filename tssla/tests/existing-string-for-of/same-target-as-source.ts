function inspect(): void {
  let text = 'é𐐷中';
  let count = 0;
  let trail = '';
  for (text of text) {
    count += 1;
    trail = trail + text;
    text = 'changed';
  }
  console.log(count, trail === 'é𐐷中', text);
}
inspect();
