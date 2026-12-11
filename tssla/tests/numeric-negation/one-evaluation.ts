let calls = 0;
function operand(): number {
  calls += 1;
  return 0;
}
const result = -operand();
console.log(1 / result, calls);
