function inspect(): void {
  const record: { record: string | undefined; 'other-name': boolean | undefined } = {
    'other-name': undefined, record: undefined,
  };
  console.log(Object.hasOwn(record, 'other-name'), Object.hasOwn(record, 'record'), Object.hasOwn(record, 'constructor'));
  console.log(record.record === undefined, record['other-name'] === undefined);
}
inspect();
