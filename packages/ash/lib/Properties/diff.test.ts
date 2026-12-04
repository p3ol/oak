import { getChangedPaths, getUpdates, setIn } from './diff';

describe('diff', () => {
  it('should find changed paths', () => {
    expect(getChangedPaths(
      { a: 1, b: { c: 1, d: [1] }, e: 'x' },
      { a: 1, b: { c: 2, d: [1, 2] }, f: true },
    )).toEqual([['b', 'c'], ['b', 'd'], ['e'], ['f']]);

    // Added objects only return their own values
    expect(getChangedPaths({}, { settings: { size: 6 } }))
      .toEqual([['settings', 'size']]);
  });

  it('should build updates keeping unchanged nested values', () => {
    const target = { settings: { size: 6, gap: '10px' }, content: 'Old' };
    const next = { settings: { size: 12, gap: '0px' }, content: 'New' };

    expect(getUpdates(target, next, [['settings', 'size'], ['content']]))
      .toEqual({ settings: { size: 12, gap: '10px' }, content: 'New' });
  });

  it('should ignore prototype related keys', () => {
    const polluted = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"p":1}}}'
    );
    const paths = getChangedPaths({}, polluted);

    expect(paths).toEqual([]);

    getUpdates({}, polluted, [['__proto__', 'polluted']]);
    setIn({}, ['__proto__', 'polluted'], true);
    setIn({}, ['constructor', 'prototype', 'polluted'], true);

    expect(({} as any).polluted).toBeUndefined();
  });

  it('should replace non object values when setting nested values', () => {
    const target: any = { settings: null };
    setIn(target, ['settings', 'size'], 6);

    expect(target).toEqual({ settings: { size: 6 } });
  });
});
