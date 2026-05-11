import { useCallback, useEffect, useState } from 'react';
import { Album } from '../types';
import { addAlbum, deleteAlbum, getAlbums } from '../storage/albums';

export function useAlbums() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setAlbums(await getAlbums());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = useCallback(
    async (album: Album) => {
      await addAlbum(album);
      await load();
    },
    [load]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteAlbum(id);
      await load();
    },
    [load]
  );

  return { albums, loading, create, remove, reload: load };
}
