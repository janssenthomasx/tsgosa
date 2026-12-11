function inspect(text: string): void {
  let unit = 'seed';
  let count = 0;
  try {
    for (unit of text) {
      count += 1;
      if (unit === '中') throw 'done';
      console.log('before', unit);
    }
    console.log('fell through');
  } catch {
    console.log('caught', unit, count);
  }
  console.log('after', unit, count);
}
inspect('é中𐐷');
