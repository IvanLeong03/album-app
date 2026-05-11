import { Swipeable } from 'react-native-gesture-handler';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Album } from '../types';

interface Props {
  album: Album;
  thumbnailUri?: string;
  onPress: () => void;
  onDelete: () => void;
}

export function AlbumCard({ album, thumbnailUri, onPress, onDelete }: Props) {
  const handleDelete = () => {
    Alert.alert('Delete Album', `Delete "${album.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  const renderRightActions = () => (
    <TouchableOpacity style={styles.deleteAction} onPress={handleDelete}>
      <Text style={styles.deleteText}>Delete</Text>
    </TouchableOpacity>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity style={styles.card} onPress={onPress}>
        <View style={styles.textContainer}>
          <Text style={styles.name}>{album.name}</Text>
        </View>
        {thumbnailUri ? (
          <Image source={{ uri: thumbnailUri }} style={styles.thumbnail} />
        ) : null}
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumbnail: {
    width: 96,
    height: 72,
    borderRadius: 4,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    marginTop: 4,
    fontSize: 13,
    color: '#666',
  },
  deleteAction: {
    backgroundColor: '#ff3b30',
    borderRadius: 12,
    marginBottom: 12,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  deleteText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
