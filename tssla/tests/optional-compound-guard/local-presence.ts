function verify(use: boolean): void {
  let count: number | undefined = undefined;
  let title: string | null = null;
  if (count || title) console.log('not reached');
  if (use) { count = 3; title = 'ready'; }
  if (count && title) console.log(count, title);
  if (!(count && title)) console.log('absent');
}
verify(false);
verify(true);
