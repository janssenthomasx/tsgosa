function inspect(): void {
  const source: { own: number | undefined; omitted?: number; present: number } = {
    own: undefined, present: 9,
  };
  console.log(Object.hasOwn(source, 'own'), Object.hasOwn(source, 'omitted'));
}
inspect();
