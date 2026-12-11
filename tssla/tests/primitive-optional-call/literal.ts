function literalNumber(x: 3 | undefined | null): string | undefined { return x?.toString(); }
function literalBoolean(x: false | undefined | null): string | undefined { return x?.toString(); }
function literalString(x: 'fixed' | undefined | null): string | undefined { return x?.toString(); }
console.log(literalNumber(3), literalNumber(undefined), literalNumber(null));
console.log(literalBoolean(false), literalBoolean(undefined), literalBoolean(null));
console.log(literalString('fixed'), literalString(undefined), literalString(null));
