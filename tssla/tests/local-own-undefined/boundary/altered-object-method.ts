function inspect(): void {
  const source: { value: number | undefined } = { value: undefined };
  Object.hasOwn = (_object: object, _property: PropertyKey): boolean => false;
  console.log(Object.hasOwn(source, 'value'));
}
inspect();
