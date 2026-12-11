const record = { a: 1 };
const probe = record.a;
for (const key in record) console.log(key, probe);
