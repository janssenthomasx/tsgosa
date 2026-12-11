type Box = { n?: number | null; word?: string | null; flag?: boolean | null };
function verify(on: boolean): void {
  const nil: Box = { n: null, word: null, flag: null };
  const zero: Box = { n: 0, word: '', flag: false };
  const missing: Box = {};
  const nan: Box = { n: parseInt('not numeric'), word: 'present', flag: true };
  while (nil.n || missing.word || zero.flag) console.log('not reached absent or false');
  while (zero.n || zero.word || (nan.n && nan.word)) console.log('not reached 0, empty or NaN');
  let count: number | undefined = on ? 2 : undefined;
  let title: string | null = on ? 'start' : null;
  while (count && title) {
    console.log(count, title);
    count = undefined;
    title = null;
  }
  console.log('end', count, title);
}
verify(false);
verify(true);
