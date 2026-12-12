function inspect(): void {
  const sample: { explicit: number | undefined; zero: number } = { explicit: undefined, zero: 0 };
  console.log(sample.explicit === undefined, sample.explicit === null, sample.explicit ?? 6, sample.zero ?? 7);
}
inspect();
