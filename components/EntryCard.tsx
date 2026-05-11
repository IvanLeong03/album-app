import { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Entry } from '../types';

interface Props {
  entry: Entry;
  onPress: () => void;
}

export function EntryCard({ entry, onPress }: Props) {
  const [aspectRatio, setAspectRatio] = useState(4 / 3);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: entry.imageUri }}
        style={[styles.image, { aspectRatio }]}
        onLoad={(e) => setAspectRatio(e.nativeEvent.source.width / e.nativeEvent.source.height)}
      />
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>
          {entry.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  image: {
    width: '100%',
    backgroundColor: '#eee',
  },
  meta: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 4
  },
});
