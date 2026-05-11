import { useCallback, useEffect, useState } from 'react';
import { Entry } from '../types';
import { addEntry, deleteEntry, getEntriesForAlbum, updateEntry } from '../storage/entries';

export function useEntries(albumId: string) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setEntries(await getEntriesForAlbum(albumId));
    setLoading(false);
  }, [albumId]);

  useEffect(() => {
    load();
  }, [load]);

  const create = useCallback(
    async (entry: Entry) => {
      await addEntry(entry);
      await load();
    },
    [load]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteEntry(id);
      await load();
    },
    [load]
  );

  const update = useCallback(
    async (entry: Entry) => {
      await updateEntry(entry);
      await load();
    },
    [load]
  );

  return { entries, loading, create, remove, update, reload: load };
}
