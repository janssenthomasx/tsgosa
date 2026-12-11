type Point = { x: number; y: number; label: string };
function render({ y, x: first, label }: Point, extra: number): void {
  console.log(first, y, label, extra);
}
const point: Point = { x: 4, y: 7, label: 'work' };
render(point, 3);
render({ x: -2, y: 9, label: '' }, 0);
