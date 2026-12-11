function enumerate(count: number): void {
  for (const key in { entry: 1 }) console.log(key, count);
}
enumerate((console.log('before'), 1));
