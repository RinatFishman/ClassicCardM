// Saved shows, demo tickets and the under-30 confirmation, kept on the phone.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = { saved: 'cm.saved', tickets: 'cm.tickets', u30ok: 'cm.u30ok' } as const;
export type Stored = { saved: string[]; tickets: string[]; u30ok: boolean };

async function read(key: string): Promise<unknown> {
  try {
    const v = await AsyncStorage.getItem(key);
    return v ? (JSON.parse(v) as unknown) : null;
  } catch {
    return null;
  }
}

const strings = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);

export async function loadStored(): Promise<Stored> {
  const [saved, tickets, u30ok] = await Promise.all([read(KEYS.saved), read(KEYS.tickets), read(KEYS.u30ok)]);
  return { saved: strings(saved), tickets: strings(tickets), u30ok: u30ok === true };
}

export function store(key: keyof typeof KEYS, value: unknown) {
  AsyncStorage.setItem(KEYS[key], JSON.stringify(value)).catch(() => {});
}
