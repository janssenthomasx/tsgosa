function inspect(): void {
  const source: { value: number | undefined; present: number } = { value: undefined, present: 9 };
  console.log(Object.hasOwn((console.log('receiver'), source), (console.log('key'), 'present')));
}
inspect();
