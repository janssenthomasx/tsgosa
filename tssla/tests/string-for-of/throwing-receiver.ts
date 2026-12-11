function source(stop: boolean): string {
  console.log('receiver', stop);
  if (stop) throw 'stopped';
  return '中';
}
function inspect(stop: boolean): void {
  try {
    for (const value of source(stop)) console.log('enter', value);
    console.log('after loop');
  } catch (err) {
    console.log('caught');
  }
}
inspect(true);
inspect(false);
