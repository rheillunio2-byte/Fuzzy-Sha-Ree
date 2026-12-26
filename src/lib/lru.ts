/** Small least-recently-used cache so custom colours and long sessions cannot grow memory forever. */
export function lru<T>(max: number, dispose?: (value: T) => void) {
  const map = new Map<string, T>();
  return {
    get(key: string) {
      const v = map.get(key);
      if (v !== undefined) { map.delete(key); map.set(key, v); }
      return v;
    },
    set(key: string, value: T) {
      map.delete(key);
      map.set(key, value);
      while (map.size > max) {
        const [oldKey, old] = map.entries().next().value as [string, T];
        map.delete(oldKey);
        dispose?.(old);
      }
      return value;
    },
    has: (key: string) => map.has(key),
    get size() { return map.size; },
  };
}
