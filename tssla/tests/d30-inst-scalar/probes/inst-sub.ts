class C {}
class D extends C {}
const d = new D();
console.log(d instanceof C);
console.log(d instanceof D);
