const record = { a: 1 };
const second = record;
for (const key in record) console.log(key);
console.log(second === record);
