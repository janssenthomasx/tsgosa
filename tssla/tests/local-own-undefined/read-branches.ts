function inspect(): void {
  const first: { key: number | undefined; regular: number } = { key: undefined, regular: 5 };
  const second: { key?: number } = {};
  const own = Object.hasOwn(first, 'key');
  console.log('before');
  if (own && !Object.hasOwn(second, 'key')) {
    console.log(first.key ?? 7, Object.hasOwn(first, 'key'), Object.hasOwn(first, 'regular'));
  } else {
    console.log('wrong branch');
  }
  console.log('after', Object.hasOwn(second, 'key'));
}
inspect();
