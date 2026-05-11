import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryCard } from '../../../components/EntryCard';
import { useEntries } from '../../../hooks/useEntries';
import { getAlbum, updateAlbum } from '../../../storage/albums';
import { Album, Entry } from '../../../types';

type SortBy = 'date' | 'rating';

const RATING_RANK: Record<NonNullable<Entry['rating']>, number> = {
  'life-changing': 3,
  love: 2,
  like: 1,
};

function sortEntries(entries: Entry[], by: SortBy): Entry[] {
  const copy = [...entries];
  if (by === 'date') {
    return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return copy.sort((a, b) => (RATING_RANK[b.rating!] ?? 0) - (RATING_RANK[a.rating!] ?? 0));
}

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, loading, reload } = useEntries(id);
  const [album, setAlbum] = useState<Album | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>('date');
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const router = useRouter();

  useEffect(() => {
    getAlbum(id).then((a) => setAlbum(a ?? null));
  }, [id]);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const openEditModal = () => {
    setEditName(album?.name ?? '');
    setEditDescription(album?.description ?? '');
    setDropdownVisible(false);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!album) return;
    if (!editName.trim()) {
      Alert.alert('Name required', 'Please enter a name for the album.');
      return;
    }
    const updated: Album = {
      ...album,
      name: editName.trim(),
      description: editDescription.trim() || undefined,
    };
    await updateAlbum(updated);
    setAlbum(updated);
    setEditModalVisible(false);
  };

  const selectSort = (option: SortBy) => {
    setSortBy(option);
    setDropdownVisible(false);
  };

  const sorted = sortEntries(entries, sortBy);

  if (loading) return null;

  return (
    <>
      <Stack.Screen
        options={{
          title: album?.name ?? '',
          headerBackTitle: 'Albums',
        }}
      />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <>
              <Text style={styles.about}>About this album</Text>
              {album?.description ? (
                <Text style={styles.description}>{album.description}</Text>
              ) : null}
              <TouchableOpacity
                style={styles.optionsButton}
                onPress={() => setDropdownVisible(true)}
              >
                <Text style={styles.optionsButtonText}>Options</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => router.push(`/album/${id}/new-entry`)}
              >
                <Text style={styles.createButtonText}>+ New Entry</Text>
              </TouchableOpacity>
            </>
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No entries yet. Add one above.</Text>
          }
          renderItem={({ item }) => (
            <EntryCard
              entry={item}
              onPress={() => router.push(`/album/${id}/entry/${item.id}`)}
            />
          )}
        />

      </SafeAreaView>

      <Modal
        visible={dropdownVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={styles.sheetOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sheet}>
                <TouchableOpacity style={styles.sheetRow} onPress={openEditModal}>
                  <Text style={styles.sheetRowText}>Edit Album</Text>
                </TouchableOpacity>
                <View style={styles.sheetDivider} />
                <Text style={styles.sheetSectionLabel}>Sort</Text>
                <TouchableOpacity style={styles.sheetRow} onPress={() => selectSort('date')}>
                  <Text style={styles.sheetRowText}>Date (newest first)</Text>
                  {sortBy === 'date' && <Text style={styles.sheetCheck}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.sheetRow} onPress={() => selectSort('rating')}>
                  <Text style={styles.sheetRowText}>Rating (highest first)</Text>
                  {sortBy === 'rating' && <Text style={styles.sheetCheck}>✓</Text>}
                </TouchableOpacity>
                <View style={styles.sheetDivider} />
                <TouchableOpacity style={styles.sheetRow} onPress={() => setDropdownVisible(false)}>
                  <Text style={styles.sheetCancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalWrap}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>Edit Album</Text>
                <Text style={styles.modalLabel}>Name</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Album name"
                  autoFocus
                />
                <Text style={styles.modalLabel}>Description (optional)</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalInputMultiline]}
                  value={editDescription}
                  onChangeText={setEditDescription}
                  placeholder="What is this board about?"
                  multiline
                />
                <TouchableOpacity style={styles.modalSave} onPress={handleSaveEdit}>
                  <Text style={styles.modalSaveText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalCancel} onPress={() => setEditModalVisible(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  list: { padding: 16 },
  about: {
    fontSize: 12,
    fontWeight: '400',
    color: '#888',
    marginBottom: 4,
  },
  description: {
    fontSize: 20,
    fontWeight: '600',
    color: '#222',
    marginBottom: 16,
    lineHeight: 24,
  },
  optionsButton: {
    backgroundColor: '#111',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  optionsButtonText: { color: '#eee', fontWeight: '500', fontSize: 12 },
  createButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: { color: '#000', fontWeight: '600', fontSize: 16 },
  empty: { textAlign: 'center', color: '#999', marginTop: 12 },
  // Options bottom sheet
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingBottom: 32,
    overflow: 'hidden',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  sheetRowText: { fontSize: 16, color: '#111' },
  sheetCheck: { fontSize: 15, color: '#111', fontWeight: '600' },
  sheetDivider: { height: StyleSheet.hairlineWidth, backgroundColor: '#e5e5e5' },
  sheetSectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
    textTransform: 'uppercase',
  },
  sheetCancelText: { fontSize: 16, color: '#888' },
  // Edit album modal
  modalWrap: { flex: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 20,
    color: '#111',
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 16,
  },
  modalInputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalSave: {
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalSaveText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  modalCancel: {
    padding: 10,
    alignItems: 'center',
  },
  modalCancelText: { color: '#888', fontSize: 15 },
});
