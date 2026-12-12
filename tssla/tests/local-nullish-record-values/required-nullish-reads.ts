function inspect(): void {
  const sample: {
    missing?: boolean;
    count: number | null;
    zero: number;
    text: string | undefined;
  } = { text: undefined, zero: 0, count: null };
  console.log(sample.count === null, sample.text === undefined, sample.missing === undefined);
  console.log(sample.count ?? 6, sample.text ?? 'empty', sample.missing ?? false, sample.zero ?? 7);
}
inspect();
