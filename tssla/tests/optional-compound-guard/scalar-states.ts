type Box = { n?: number | null; word?: string | null; flag?: boolean | null };
function show(): void {
  const absent: Box = {};
  const nil: Box = { n: null, word: null, flag: null };
  const zero: Box = { n: 0, word: '', flag: false };
  const invalid: Box = { n: parseInt('invalid'), word: 'yes', flag: true };
  const good: Box = { n: 2, word: 'present', flag: true };
  if (absent.n && good.word) console.log('not reached: undefined');
  if (nil.n || nil.word) console.log('not reached: null');
  if (zero.n || zero.word || zero.flag) console.log('not reached: falsy');
  if (invalid.n && invalid.word) console.log('not reached: NaN');
  if (!(zero.n || (zero.word && invalid.flag))) console.log('not and');
  if (invalid.n || (good['word'] && good.flag)) console.log('truthy');
  if (good.n && good.word) console.log(good.n, good.word);
}
show();
