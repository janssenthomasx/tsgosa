function fallback(): number {
  console.log('evaluate default');
  return 12;
}
function fromOptions(config: { port?: number | null }): void {
  const { port = fallback() } = config;
  console.log(port);
}
function fromEntries(entries: (number | null | undefined)[]): void {
  const [value = fallback()] = entries;
  console.log(value);
}
const noPort: { port?: number | null } = {};
const nullPort: { port?: number | null } = { port: null };
const zero: { port?: number | null } = { port: 0 };
fromOptions(noPort);
fromOptions(nullPort);
fromOptions(zero);
const empty: (number | null | undefined)[] = [];
const nullOnly: (number | null | undefined)[] = [null];
fromEntries(empty);
fromEntries(nullOnly);
