import { authenticateAsync } from 'expo-local-authentication';

export type Unlock = 'open' | 'no-passcode' | 'closed';

/** Fragt nach Face ID, sonst nach dem iPhone-Code. In Expo Go kommt immer der Code. */
export async function askOwner(reason: string): Promise<Unlock> {
  try {
    const result = await authenticateAsync({ promptMessage: reason, cancelLabel: 'Abbrechen' });
    if (result.success) return 'open';
    return result.error === 'passcode_not_set' ? 'no-passcode' : 'closed';
  } catch {
    return 'closed';
  }
}
