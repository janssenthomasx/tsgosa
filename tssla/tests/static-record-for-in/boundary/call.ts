let calls = 0;
function make(): { a: number } { calls += 1; return { a: 1 }; }
for (const key in make()) console.log(key);
console.log(calls);
