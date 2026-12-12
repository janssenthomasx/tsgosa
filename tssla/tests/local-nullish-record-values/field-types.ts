function inspect(): void {
  const sample: { text?: string | null; omitted?: string; explicit?: string; flag?: boolean } = {
    text: null, explicit: undefined, flag: false,
  };
  console.log(typeof sample.text, typeof sample.omitted, typeof sample.explicit, typeof sample.flag);
  console.log(sample.text ?? '<null>', sample.omitted ?? '<missing>', sample.flag ?? true);
}
inspect();
