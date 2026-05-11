# Moodboard Journal

Personal mobile app for saving and annotating visual inspiration — design, fashion, 
interior design, and more.

## Stack
- React Native with Expo (managed workflow)
- TypeScript
- expo-router (file-based navigation)
- AsyncStorage + expo-file-system (local persistence, no backend)
- expo-image-picker (camera roll access)
- Node 20+

## Data Model
- `Album` — id, name, description?, createdAt
- `Entry` — id, albumId, imageUri (local file path), title, comments, rating?, createdAt
  - `rating` is optional: `'like' | 'love' | 'life-changing'`
- Stored as JSON in AsyncStorage; images copied to app's document directory

## Project Structure
- `app/` — expo-router screens (file-based routing)
- `app/(tabs)/` — single-tab shell (tab bar hidden); contains the albums list screen
- `app/new-album.tsx` — stack screen for creating a new album (pushed from albums header "+" button)
- `app/album/[id]/index.tsx` — album detail screen (entry list)
- `app/album/[id]/new-entry.tsx` — create a new entry
- `app/album/[id]/entry/[entryId].tsx` — view/edit an existing entry (comments, rating, delete)
- `components/` — reusable UI components
- `hooks/` — custom hooks (useAlbums, useEntries)
- `storage/` — AsyncStorage read/write helpers
- `types/` — shared TypeScript interfaces

## Key Commands
- Start dev server: `npx expo start`
- Run on iOS simulator: `npx expo run:ios`
- Run on Android: `npx expo run:android`
- Type check: `npx tsc --noEmit`
- Install new package: `npx expo install <package>` (not plain npm install)

## Conventions
- Functional components only, no class components
- Always use `npx expo install` for new packages — it pins compatible versions
- Images must be copied to `FileSystem.documentDirectory` on import; never store 
  raw URIs from the picker (they become invalid after app restart)
- All AsyncStorage keys defined as constants in `storage/keys.ts`
- Full-size entry images (EntryCard, new-entry preview, view-entry) use dynamic aspect ratio
  via `onLoad`: initialise `useState(4 / 3)`, update with `e.nativeEvent.source.width / height`
- Album card thumbnails are fixed-size (4:3 crop) — dynamic sizing would break the card row layout
- Navigation: no bottom tab bar — new album is a stack push from a "+" header button on the albums screen

## Hard Rules
- No Expo SDK APIs that require a custom dev client unless absolutely necessary
- Don't use React Navigation directly — expo-router only
- No backend, no auth, no cloud sync — local only for now