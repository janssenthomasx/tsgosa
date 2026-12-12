function inspect(): void {
  const sample: { nil?: number | null; explicit?: number; missing?: number; zero: number } = {
    explicit: undefined, zero: 0, nil: null,
  };
  const nil = sample.nil;
  const explicit = sample.explicit;
  const missing = sample.missing;
  const zero = sample.zero;
  console.log(nil === null, explicit === undefined, missing === undefined, zero === 0);
  console.log(nil ?? 11, explicit ?? 12, missing ?? 13, zero ?? 14);
}
inspect();
