function inspect(): void {
  const Object = { hasOwn(_other: { value: number | undefined }, _key: string): boolean { return false; } };
  const source: { value: number | undefined } = { value: undefined };
  console.log(Object.hasOwn(source, 'value'));
}
inspect();
