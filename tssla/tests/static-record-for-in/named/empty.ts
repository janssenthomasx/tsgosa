function check(always: boolean): boolean {
  for (const key in {}) console.log('not reached', key);
  for (const key in ({ first: 1, second: 2 })) {
    if (key === 'first') return always;
  }
  return !always;
}
console.log(check(true));
console.log(check(false));
export {};
