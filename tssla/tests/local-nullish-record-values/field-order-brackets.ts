function inspect(): void {
  const sample: {
    first?: number;
    'nil.key'?: number | null;
    recorded: number;
    'undef.key'?: number;
    last?: number;
  } = { last: 101, 'undef.key': undefined, recorded: 47, 'nil.key': null };
  console.log(sample.first === undefined, sample['nil.key'] === null, sample['undef.key'] === undefined);
  console.log(sample.last ?? 9, sample.recorded === 47, sample['nil.key'] ?? 19);
}
inspect();
