function inspect(): void {
  const source: { value: number | undefined } = { value: undefined };
  source.value = 7;
  console.log(Object.hasOwn(source, 'value'), source.value === 7);
}
inspect();
