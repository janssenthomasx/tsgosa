function enumerate(): void {
  for (const key in { ['computed']: 1, entry: 2 }) console.log(key);
}
enumerate();
