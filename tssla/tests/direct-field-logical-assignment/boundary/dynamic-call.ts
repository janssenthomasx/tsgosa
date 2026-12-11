let reads = 0;
function key(): 'value' { reads += 1; return 'value'; }
function show(): void {
  const box = { value: 0 };
  console.log(box[key()] ||= 3, box.value, reads);
}
show();
