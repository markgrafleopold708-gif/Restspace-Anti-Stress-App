import { useSyncExternalStore } from 'react';
import { storage } from './storage';

/** Ein Wert, den mehrere Seiten teilen und der einen Neustart übersteht. */
export function createStore<T>(key: string, initial: T, read: (saved: unknown) => T = (saved) => saved as T) {
  let value: T | undefined;
  const listeners = new Set<() => void>();
  const get = (): T => {
    if (value === undefined) {
      const saved = storage.get(key);
      value = saved === null ? initial : read(JSON.parse(saved));
    }
    return value;
  };
  const changed = (next: T) => { value = next; listeners.forEach((l) => l()); };
  const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
  return {
    get,
    // Erst speichern, dann anzeigen: Was zu sehen ist, ist auch gesichert.
    set: (next: T) => { storage.set(key, JSON.stringify(next)); changed(next); },
    reset: () => { storage.remove(key); changed(initial); },
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}
