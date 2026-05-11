import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="new-album" options={{ title: 'New Album' }} />
        <Stack.Screen name="album/[id]/index" options={{ title: '' }} />
        <Stack.Screen name="album/[id]/new-entry" options={{ title: '' }} />
        <Stack.Screen name="album/[id]/entry/[entryId]" options={{ title: '' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
