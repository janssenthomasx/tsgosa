type Point = { x: number; y: number; label: string };
function render(source: Point, extra: number): void {
  const { y, x: first, label } = source;
  console.log(first, y, label, extra);
}
function renderArray(source: number[], suffix: string): void {
  const [first, , third] = source;
  console.log(first, third, suffix);
}
const point: Point = { x: 4, y: 7, label: 'work' };
render(point, 3);
render({ x: -2, y: 9, label: '' }, 0);
renderArray([1, 2, 3], 'all');
renderArray([0], 'short');
