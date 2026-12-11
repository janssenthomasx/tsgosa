function produce(value: number | null | undefined): number | null | undefined {
  console.log('receiver');
  return value;
}
function show(value: number | null | undefined): string | undefined {
  return produce(value)?.toString();
}
function fallback(): string {
  console.log('fallback');
  return 'missing';
}
console.log(show(null) ?? fallback());
console.log(show(0) ?? fallback());
console.log(produce(undefined)?.toString() ?? fallback());
console.log(produce(12)?.toString() ?? fallback());
