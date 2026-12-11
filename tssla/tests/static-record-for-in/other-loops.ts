const names: string[] = ['a', 'b', 'c'];
for (const item of names) {
  if (item === 'b') continue;
  console.log('of', item);
}
for (let i = 0; i < 4; i += 1) {
  if (i === 2) break;
  console.log('classic', i);
}
