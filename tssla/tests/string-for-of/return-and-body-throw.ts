function find(text: string): string {
  for (const unit of text) {
    if (unit === '𐐷') {
      console.log('found');
      return unit;
    }
    console.log('before', unit);
  }
  return 'none';
}
function failAt(text: string): void {
  try {
    for (const unit of text) {
      if (unit === '中') throw 'stopped';
      console.log('body', unit);
    }
    console.log('finished');
  } catch (err) {
    console.log('caught');
  }
  console.log('after');
}
console.log(find('é𐐷中'));
console.log(find(''));
failAt('é中𐐷');
