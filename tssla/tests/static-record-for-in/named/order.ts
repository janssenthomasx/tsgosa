function keys(suffix: string, include: boolean): string {
  const record: { last: number; absent?: boolean; '10': number; '2': number; '01': number } =
    { '10': 10, '01': 1, '2': 2, last: 9 };
  let result = '';
  for (const key in record) {
    if (!include && key === '01') continue;
    result += key + ':';
  }
  return result + suffix;
}
console.log(keys('done', true));
console.log(keys('done', false));
