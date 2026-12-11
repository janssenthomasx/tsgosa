function verify(skip: string): void {
  const record = { a: 1, b: 2, c: 3, d: 4 };
  let seen = '';
  try {
    outer: for (const key in record) {
      if (key === skip) continue;
      for (const inner in { x: 1, y: 2 }) {
        if (key === 'b' && inner === 'y') continue outer;
        if (key === 'c' && inner === 'y') break outer;
        seen += key + inner + ';';
      }
    }
    console.log('loop', seen);
    for (const key in { before: 1, stop: 2, after: 3 }) {
      if (key === 'stop') throw 29;
      console.log(key);
    }
    console.log('not reached');
  } catch { console.log('caught'); }
  console.log('finish');
}
verify('a');
