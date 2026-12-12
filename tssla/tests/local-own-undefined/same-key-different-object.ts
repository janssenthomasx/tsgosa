function inspect(): void {
  const own: { item?: number | undefined } = { item: undefined };
  const omitted: { item?: number | undefined } = {};
  const present: { item?: number | undefined } = { item: 0 };
  console.log(Object.hasOwn(own, 'item'), Object.hasOwn(omitted, 'item'), Object.hasOwn(present, 'item'));
  console.log(own.item === undefined, omitted.item === undefined, present.item === 0);
}
inspect();
