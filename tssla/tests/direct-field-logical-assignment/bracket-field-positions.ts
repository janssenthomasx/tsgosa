function numberRhs(label: string): number { console.log(label); return 13; }
function textRhs(label: string): string { console.log(label); return '新的'; }

function show(): void {
  const box: { first: number; count?: number; 'row.total': string; '在线': boolean; tail: string } =
    { first: 5, 'row.total': '', '在线': false, tail: 'unchanged' };

  const inserted = (box['count'] ??= numberRhs('fill absent middle field'));
  const next: number = (box['first'] &&= numberRhs('write first field'));
  const text: string = (box['row.total'] ||= textRhs('write quoted key'));
  const online: boolean = (box['在线'] ||= true);
  const tail: string = (box['tail'] ||= textRhs('unreachable tail'));
  console.log(inserted, next, text, online, tail);
  console.log(box.first, box['count'], box['row.total'], box['在线'], box.tail);

  // An escape is decoded to the same static key, not a runtime key expression.
  const keep: string = (box['ta\u0069l'] ??= textRhs('unreachable escaped key'));
  console.log(keep);
}
show();
