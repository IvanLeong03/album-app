import AsyncStorage from '@react-native-async-storage/async-storage';
import { Album } from '../types';
import { STORAGE_KEYS } from './keys';

export async function getAlbums(): Promise<Album[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ALBUMS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveAlbums(albums: Album[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ALBUMS, JSON.stringify(albums));
}

export async function addAlbum(album: Album): Promise<void> {
  const albums = await getAlbums();
  await saveAlbums([...albums, album]);
}

export async function deleteAlbum(id: string): Promise<void> {
  const albums = await getAlbums();
  await saveAlbums(albums.filter((a) => a.id !== id));
}

export async function getAlbum(id: string): Promise<Album | undefined> {
  const albums = await getAlbums();
  return albums.find((a) => a.id === id);
}

export async function updateAlbum(updated: Album): Promise<void> {
  const albums = await getAlbums();
  await saveAlbums(albums.map((a) => (a.id === updated.id ? updated : a)));
}
