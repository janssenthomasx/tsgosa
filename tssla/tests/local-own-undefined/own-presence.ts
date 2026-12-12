function inspect(): void {
  const own: { nil: number | null; explicit: number | undefined; zero: number } = {
    nil: null, explicit: undefined, zero: 0,
  };
  const missing: { notHere?: number } = {};
  console.log(own.explicit === undefined, missing.notHere === undefined);
  console.log(Object.hasOwn(own, 'nil'), Object.hasOwn(own, 'explicit'), Object.hasOwn(own, 'zero'), Object.hasOwn(missing, 'notHere'));
}
inspect();
