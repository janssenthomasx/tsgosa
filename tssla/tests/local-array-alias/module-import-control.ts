import { importedItems } from './module-import-data.ts';
const a: number[] = [];
a.push(1);
const alias = a;
alias[0] = 7;
alias.push(2);
console.log('entry', importedItems[1], a === alias, a.length, alias.length, a[0], alias[1]);
