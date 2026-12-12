function inspect(): void {
  const present: { truth: boolean; text: string; counter: number; nil: number | null } = {
    text: '', counter: 0, truth: false, nil: null,
  };
  const omitted: { absent?: number } = {};
  console.log(Object.hasOwn(present, 'truth'), Object.hasOwn(present, 'text'), Object.hasOwn(present, 'counter'), Object.hasOwn(present, 'nil'));
  console.log(Object.hasOwn(omitted, 'absent'), Object.hasOwn(present, 'notHere'));
}
inspect();
