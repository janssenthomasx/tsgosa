function inspect(): void {
  const sample: {
    nil?: number | null;
    explicit?: number;
    omitted?: number;
    zero: number;
    flag: boolean;
  } = { nil: null, explicit: undefined, zero: 0, flag: false };
  console.log(sample.nil === null, sample.nil === undefined);
  console.log(sample.explicit === null, sample.explicit === undefined);
  console.log(sample.omitted === null, sample.omitted === undefined);
  console.log(sample.nil ?? 11, sample.explicit ?? 12, sample.omitted ?? 13, sample.zero ?? 14);
  console.log(sample.zero === 0, sample.flag === false);
}
inspect();
