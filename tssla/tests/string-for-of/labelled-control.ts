function run(): void {
  outer: for (const first of '甲乙丙丁') {
    for (const second of 'é中𐐷') {
      if (first === '甲' && second === 'é') {
        console.log('continue outer');
        continue outer;
      }
      if (first === '乙' && second === '中') {
        console.log('continue inner');
        continue;
      }
      if (first === '乙' && second === '𐐷') {
        console.log('break inner');
        break;
      }
      if (first === '丙' && second === '中') {
        console.log('break outer');
        break outer;
      }
      console.log(first, second);
    }
    console.log('after inner', first);
  }
  console.log('after outer');
}
run();
