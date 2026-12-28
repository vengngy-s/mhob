import { useSyncExternalStore } from 'react';

/** Something kept on this device only. It survives a reload, and other open tabs follow along. */
export function deviceStore<T>(key: string, clean: (saved: any) => T) {
  const read = (): T => {
    try { return clean(JSON.parse(localStorage.getItem(key) ?? 'null')); } catch { return clean(null); }
  };
  let value = read();
  const listeners = new Set<() => void>();
  const tell = () => listeners.forEach((l) => l());
  addEventListener('storage', (e) => { if (e.key === key || e.key === null) { value = read(); tell(); } });
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
  const get = () => value;
  return {
    get,
    set(next: T) {
      value = next;
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing: kept until the page closes */ }
      tell();
    },
    use: () => useSyncExternalStore(subscribe, get),
  };
}
