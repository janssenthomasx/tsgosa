type Config = { retries?: number | null; quiet?: boolean | null; title?: string };
function missingNumber(): number {
  console.log('default retries');
  return 6;
}
function report({ retries = missingNumber(), quiet = true, title: label = 'untitled' }: Config): void {
  console.log(retries === null, retries === undefined, retries, quiet === null, quiet, label === '', label);
}
const missing: Config = {};
const explicitUndefined: Config = { retries: undefined, quiet: undefined, title: undefined };
const explicitNull: Config = { retries: null, quiet: null, title: '' };
const falsy: Config = { retries: 0, quiet: false, title: '' };
const ordinaryNaN: Config = { retries: parseInt('not a number'), quiet: false, title: '标题' };
report(missing);
report(explicitUndefined);
report(explicitNull);
report(falsy);
report(ordinaryNaN);
