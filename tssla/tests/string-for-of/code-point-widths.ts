function widths(value: string): void {
  let count = 0;
  let score = 0;
  for (const unit of value) {
    count += 1;
    if (unit === 'A') score += 1;
    if (unit === '\u007f') score += 2;
    if (unit === '\u0080') score += 4;
    if (unit === '\u07ff') score += 8;
    if (unit === '\u0800') score += 16;
    if (unit === '\uffff') score += 32;
    if (unit === '\u{10000}') score += 64;
    if (unit === '\u{10ffff}') score += 128;
    if (unit === '\0') score += 256;
  }
  console.log(count, score);
}
widths('A\u007f\u0080\u07ff\u0800\uffff\u{10000}\u{10ffff}\0');
widths('\u{10ffff}');
widths('\u07ff');
widths('\u0800');
widths('\0');
