function render([first, , third]: number[], suffix: string): void {
  console.log(first, third, suffix);
}
const entries: number[] = [1, 2, 3];
render(entries, 'all');
render([0], 'short');
