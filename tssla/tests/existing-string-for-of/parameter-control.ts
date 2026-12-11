function inspect(unit = 'seed'): void {
  for (unit of 'ab') console.log('parameter', unit);
  console.log('after', unit);
}
inspect();
