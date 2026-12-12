function inspect(): void {
  const source: { value: number | undefined; present: number } = { value: undefined, present: 9 };
  console.log('value' in source, Object.hasOwn(source, 'value'));
}
inspect();
