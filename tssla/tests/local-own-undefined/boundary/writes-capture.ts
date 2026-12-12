function inspect(): void {
  const source: { value?: number | undefined; present: number } = { value: undefined, present: 9 };
  function clear(): void { delete source.value; }
  clear();
  console.log(Object.hasOwn(source, 'value'), Object.hasOwn(source, 'present'));
}
inspect();
