type Options = { retries?: number | null; quiet?: boolean; title?: string };
function show({ retries, quiet, title: label }: Options): void {
  console.log(typeof retries, retries === undefined, retries === null, retries ?? 9);
  console.log(typeof quiet, quiet === undefined, quiet ?? true);
  console.log(typeof label, label === undefined, label === '', label ?? 'absent');
}
const empty: Options = {};
const present: Options = { retries: 0, quiet: false, title: '' };
const nullRetry: Options = { retries: null, quiet: true, title: "ready" };
const explicitVoid: Options = { retries: undefined, quiet: undefined, title: undefined };
show(empty);
show(present);
show(nullRetry);
show(explicitVoid);
show({});
show({ title: '你好' });
