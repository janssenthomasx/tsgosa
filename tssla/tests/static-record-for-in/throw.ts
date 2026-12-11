const record = { before: 1, stop: 2, after: 3 };
try {
  for (const key in record) {
    if (key === 'stop') throw 29;
    console.log(key);
  }
  console.log('not reached');
} catch {
  console.log('caught');
}
console.log('done');
