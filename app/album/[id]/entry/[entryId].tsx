import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEntries } from '../../../../hooks/useEntries';
import { getEntry } from '../../../../storage/entries';
import { Entry } from '../../../../types';

const RATINGS: { value: Entry['rating']; label: string }[] = [
  { value: 'like', label: 'Like' },
  { value: 'love', label: 'Love' },
  { value: 'life-changing', label: 'Life-changing' },
];

export default function ViewEntryScreen() {
  const { id: albumId, entryId } = useLocalSearchParams<{ id: string; entryId: string }>();
  const { remove, update } = useEntries(albumId);
  const router = useRouter();

  const [entry, setEntry] = useState<Entry | null>(null);
  const [title, setTitle] = useState('');
  const [aspectRatio, setAspectRatio] = useState(4 / 3);
  const [comments, setComments] = useState<string[]>(['']);
  const [rating, setRating] = useState<Entry['rating']>(undefined);

  useEffect(() => {
    getEntry(entryId).then((e) => {
      if (e) {
        setEntry(e);
        setTitle(e.title);
        setComments(e.comments.length > 0 ? e.comments : ['']);
        setRating(e.rating);
      }
    });
  }, [entryId]);

  const updateComment = (index: number, value: string) => {
    setComments((prev) => prev.map((c, i) => (i === index ? value : c)));
  };

  const removeComment = (index: number) => {
    setComments((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [''];
    });
  };

  const addComment = () => {
    setComments((prev) => [...prev, '']);
  };

  const lastCommentFilled = comments[comments.length - 1].trim() !== '';

  const handleSave = async () => {
    if (!entry) return;
    await update({
      ...entry,
      title: title.trim() || entry.title,
      comments: comments.map((c) => c.trim()).filter(Boolean),
      rating,
    });
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete Entry', 'Delete this entry? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove(entryId);
          router.back();
        },
      },
    ]);
  };

  if (!entry) return null;

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              contentContainerStyle={styles.container}
              keyboardShouldPersistTaps="handled"
            >
              <Image
                source={{ uri: entry.imageUri }}
                style={[styles.image, { aspectRatio }]}
                onLoad={(e) => setAspectRatio(e.nativeEvent.source.width / e.nativeEvent.source.height)}
              />

              <TextInput
                style={styles.titleInput}
                value={title}
                onChangeText={setTitle}
                placeholder="Title"
              />

              <Text style={styles.label}>Rating (optional)</Text>
              <View style={styles.ratingRow}>
                {RATINGS.map(({ value, label }) => (
                  <TouchableOpacity
                    key={value}
                    style={[styles.ratingPill, rating === value && styles.ratingPillSelected]}
                    onPress={() => setRating(rating === value ? undefined : value)}
                  >
                    <Text style={[styles.ratingPillText, rating === value && styles.ratingPillTextSelected]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Comments</Text>
              {comments.map((comment, index) => (
                <View key={index} style={styles.commentRow}>
                  <TextInput
                    style={[styles.input, styles.commentInput]}
                    value={comment}
                    onChangeText={(val) => updateComment(index, val)}
                    placeholder="Add a comment..."
                  />
                  {(comments.length > 1 || comment.trim() !== '') && (
                    <TouchableOpacity style={styles.removeButton} onPress={() => removeComment(index)}>
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <TouchableOpacity
                style={[styles.addCommentButton, !lastCommentFilled && styles.addCommentDisabled]}
                onPress={addComment}
                disabled={!lastCommentFilled}
              >
                <Text style={[styles.addCommentText, !lastCommentFilled && styles.addCommentTextDisabled]}>
                  + Add Comment
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.deleteButtonText}>Delete Entry</Text>
              </TouchableOpacity>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f5f5' },
  flex: { flex: 1 },
  container: { padding: 20 },
  image: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#eee',
    marginBottom: 24,
  },
  titleInput: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111',
    marginBottom: 20,
    padding: 0,
  },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  ratingRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  ratingPill: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  ratingPillSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  ratingPillText: {
    fontSize: 13,
    color: '#444',
  },
  ratingPillTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  commentInput: {
    flex: 1,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 18,
    color: '#555',
    lineHeight: 20,
  },
  addCommentButton: {
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  addCommentDisabled: {
    borderColor: '#ccc',
  },
  addCommentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  addCommentTextDisabled: {
    color: '#ccc',
  },
  saveButton: {
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#ff3b30',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  deleteButtonText: { color: '#ff3b30', fontWeight: '600', fontSize: 15 },
});
