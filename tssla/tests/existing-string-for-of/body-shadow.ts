function inspect(): void {
  let unit = 'outer';
  let bodies = 0;
  for (unit of 'é𐐷') {
    let unit = 'inner';
    console.log(unit);
    unit = 'local only';
    bodies += 1;
  }
  console.log(bodies, unit, unit === '𐐷');
}
inspect();
