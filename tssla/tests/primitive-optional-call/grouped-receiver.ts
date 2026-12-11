function show(source: { value: number } | null | undefined): void {
  const text = (source?.value)?.toString();
  console.log(typeof text, text ?? 'missing');
}
show(undefined);
show(null);
show({ value: 0 });
show({ value: 42 });
