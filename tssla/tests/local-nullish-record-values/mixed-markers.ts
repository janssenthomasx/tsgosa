function inspect(): void {
  const sample: {
    nil: boolean | null;
    explicit: string | undefined;
    missing?: string;
    zero?: number;
    off?: boolean;
    empty?: string;
  } = { empty: "", zero: 0, nil: null, off: false, explicit: undefined };
  console.log(sample.nil === null, sample.explicit === undefined, sample.missing === undefined);
  console.log(sample.zero ?? 11, sample.off ?? true, sample.empty ?? 'fallback');
  console.log(sample.zero === 0, sample.off === false, sample.empty === "");
}
inspect();
