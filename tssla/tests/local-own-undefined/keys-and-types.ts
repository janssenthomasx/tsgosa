function inspect(): void {
  const typed: { count: number | undefined; okay?: boolean | undefined; text: string | undefined; empty: string; zero: number; nil: number | null } = {
    text: undefined, nil: null, 'okay': undefined, empty: '', count: undefined, zero: 0,
  };
  console.log(Object.hasOwn(typed, 'count'), Object.hasOwn(typed, 'okay'), Object.hasOwn(typed, 'text'));
  console.log(Object.hasOwn(typed, 'nil'), Object.hasOwn(typed, 'empty'), Object.hasOwn(typed, 'zero'), Object.hasOwn(typed, 'never'));
  console.log(typed.count === undefined, typed.okay === undefined, typed['text'] === undefined, typed.empty === '', typed.zero === 0, typed.nil === null);
}
inspect();
