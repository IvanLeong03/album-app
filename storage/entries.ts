import AsyncStorage from '@react-native-async-storage/async-storage';
import { Entry } from '../types';
import { STORAGE_KEYS } from './keys';

export async function getEntries(): Promise<Entry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ENTRIES);
  return raw ? JSON.parse(raw) : [];
}

export async function getEntriesForAlbum(albumId: string): Promise<Entry[]> {
  const entries = await getEntries();
  return entries.filter((e) => e.albumId === albumId);
}

export async function saveEntries(entries: Entry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
}

export async function addEntry(entry: Entry): Promise<void> {
  const entries = await getEntries();
  await saveEntries([...entries, entry]);
}

export async function deleteEntry(id: string): Promise<void> {
  const entries = await getEntries();
  await saveEntries(entries.filter((e) => e.id !== id));
}

export async function getEntry(id: string): Promise<Entry | undefined> {
  const entries = await getEntries();
  return entries.find((e) => e.id === id);
}

export async function updateEntry(updated: Entry): Promise<void> {
  const entries = await getEntries();
  await saveEntries(entries.map((e) => (e.id === updated.id ? updated : e)));
}
