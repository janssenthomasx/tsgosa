function inspect(): void {
  let unit = 'seed';
  outer: for (unit of 'é𐐷中') {
    for (const marker of 'ab') {
      if (unit === 'é') {
        console.log('continue outer', unit);
        continue outer;
      }
      if (unit === '𐐷' && marker === 'b') {
        console.log('break outer', unit);
        break outer;
      }
      console.log('body', unit, marker);
    }
  }
  console.log('stored', unit === '𐐷', unit);
}
inspect();
