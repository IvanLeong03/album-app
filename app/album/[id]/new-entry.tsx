import { copyAsync, documentDirectory } from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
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
import { useEntries } from '../../../hooks/useEntries';
import { Entry } from '../../../types';

const RATINGS: { value: Entry['rating']; label: string }[] = [
  { value: 'like', label: 'Like' },
  { value: 'love', label: 'Love' },
  { value: 'life-changing', label: 'Life-changing' },
];

export default function NewEntryScreen() {
  const { id: albumId } = useLocalSearchParams<{ id: string }>();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [previewAspectRatio, setPreviewAspectRatio] = useState(4 / 3);
  const [title, setTitle] = useState('');
  const [comments, setComments] = useState<string[]>(['']);
  const [rating, setRating] = useState<Entry['rating']>(undefined);
  const { create } = useEntries(albumId);
  const router = useRouter();

  const updateComment = (index: number, value: string) => {
    setComments((prev) => prev.map((c, i) => (i === index ? value : c)));
  };

  const addComment = () => {
    setComments((prev) => [...prev, '']);
  };

  const lastCommentFilled = comments[comments.length - 1].trim() !== '';

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      const filename = asset.uri.split('/').pop()!;
      const dest = `${documentDirectory}${filename}`;
      await copyAsync({ from: asset.uri, to: dest });
      setImageUri(dest);
    }
  };

  const handleSave = async () => {
    if (!imageUri) {
      Alert.alert('Image required', 'Please select an image first.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title.');
      return;
    }
    await create({
      id: Date.now().toString(),
      albumId,
      imageUri,
      title: title.trim(),
      comments: comments.map((c) => c.trim()).filter(Boolean),
      rating,
      createdAt: new Date().toISOString(),
    });
    router.back();
  };

  return (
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
            {imageUri ? (
              <TouchableOpacity onPress={pickImage}>
                <Image
                  source={{ uri: imageUri }}
                  style={[styles.preview, { aspectRatio: previewAspectRatio }]}
                  onLoad={(e) => setPreviewAspectRatio(e.nativeEvent.source.width / e.nativeEvent.source.height)}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                <Text style={styles.imagePickerText}>Tap to select image</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Minimalist living room"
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

            <Text style={styles.label}>Comments (optional)</Text>
            {comments.map((comment, index) => (
              <TextInput
                key={index}
                style={styles.input}
                value={comment}
                onChangeText={(val) => updateComment(index, val)}
                placeholder="What do you love about this?"
              />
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

            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Create Entry</Text>
            </TouchableOpacity>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f5f5' },
  flex: { flex: 1 },
  container: { padding: 20 },
  imagePicker: {
    backgroundColor: '#e8e8e8',
    borderRadius: 12,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  preview: { width: '100%', borderRadius: 12, backgroundColor: '#e8e8e8', marginBottom: 24 },
  imagePickerText: { color: '#888', fontSize: 15 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 12,
  },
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
  button: {
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
