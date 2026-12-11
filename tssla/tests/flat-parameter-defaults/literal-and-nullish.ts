type Params = { flag: false; amount: 0; label: ''; nullable?: string | null; none?: number };
function neverFlag(): false { console.log('unexpected flag'); return false; }
function neverAmount(): 0 { console.log('unexpected amount'); return 0; }
function neverLabel(): '' { console.log('unexpected label'); return ''; }
function show({ flag = neverFlag(), amount = neverAmount(), label = neverLabel(),
  nullable = null, none = undefined }: Params): void {
  console.log(flag, amount, label === '', nullable === null, none === undefined);
}
const params: Params = { flag: false, amount: 0, label: '' };
show(params);
