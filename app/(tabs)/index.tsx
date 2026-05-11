import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlatList, StyleSheet, Text } from 'react-native';
import { AlbumCard } from '../../components/AlbumCard';
import { useAlbums } from '../../hooks/useAlbums';
import { getEntries } from '../../storage/entries';

export default function AlbumsScreen() {
  const { albums, loading, reload, remove } = useAlbums();
  const [latestImageMap, setLatestImageMap] = useState<Record<string, string>>({});
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    reload();
    getEntries().then((entries) => {
      const latest: Record<string, { imageUri: string; createdAt: string }> = {};
      for (const entry of entries) {
        const existing = latest[entry.albumId];
        if (!existing || entry.createdAt > existing.createdAt) {
          latest[entry.albumId] = { imageUri: entry.imageUri, createdAt: entry.createdAt };
        }
      }
      const map: Record<string, string> = {};
      for (const albumId in latest) map[albumId] = latest[albumId].imageUri;
      setLatestImageMap(map);
    });
  }, [reload]));

  if (loading) return null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {albums.length === 0 ? (
        <Text style={styles.empty}>No albums yet. Create one</Text>
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <AlbumCard
              album={item}
              thumbnailUri={latestImageMap[item.id]}
              onPress={() => router.push(`/album/${item.id}`)}
              onDelete={() => remove(item.id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 8, color: '#999' },
});
