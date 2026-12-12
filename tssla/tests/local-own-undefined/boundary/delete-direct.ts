function inspect(): void {
  const source: { value?: number | undefined; present: number } = { value: undefined, present: 9 };
  delete source.value;
  console.log(Object.hasOwn(source, 'value'), Object.hasOwn(source, 'present'));
}
inspect();
