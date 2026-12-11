function enumerate(count: number = 3): void {
  for (const key in { entry: 1 }) console.log(key, count);
}
enumerate();
