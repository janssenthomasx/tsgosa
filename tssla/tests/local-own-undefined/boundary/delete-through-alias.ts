function inspect(): void {
  const source: { value?: number | undefined; present: number } = { value: undefined, present: 9 };
  const alias = source;
  delete alias.value;
  console.log(Object.hasOwn(source, 'value'), Object.hasOwn(source, 'present'));
}
inspect();
