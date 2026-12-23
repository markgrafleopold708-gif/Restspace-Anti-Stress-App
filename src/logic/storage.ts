import Storage from 'expo-sqlite/kv-store';

/** Kleine Ablage auf dem iPhone. Im Browser springt storage.web.ts ein. */
export const storage = {
  get: (key: string): string | null => Storage.getItemSync(key),
  set: (key: string, value: string): void => Storage.setItemSync(key, value),
  remove: (key: string): void => { Storage.removeItemSync(key); },
};
