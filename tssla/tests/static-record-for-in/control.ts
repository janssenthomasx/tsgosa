const record = { a: 1, b: 2, c: 3, d: 4 };
let count = 0;
outer: for (const key in record) {
  if (key === 'a') continue;
  for (const inner in { one: 1, two: 2, three: 3 }) {
    if (key === 'b' && inner === 'two') continue outer;
    if (key === 'c' && inner === 'two') break outer;
    count += 1;
    console.log(key, inner);
  }
}
console.log('count', count);
let stopped = 0;
for (const key in record) {
  stopped += 1;
  if (key === 'b') break;
}
console.log('break', stopped);
