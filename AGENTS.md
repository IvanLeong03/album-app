# AI Agent Instructions for Design Album App

## Project Overview
Personal mobile app for saving and annotating visual inspiration. Built with React Native, Expo (managed workflow), TypeScript, and local storage.

See [CLAUDE.md](CLAUDE.md) for detailed project description, data model, and structure.

## Key Commands
- Start dev server: `npx expo start`
- Run on iOS simulator: `npx expo run:ios`
- Run on Android: `npx expo run:android`
- Type check: `npx tsc --noEmit`
- Install new package: `npx expo install <package>` (not plain npm install)

## Conventions
- Functional components only, no class components
- Always use `npx expo install` for new packages — pins compatible versions
- Images must be copied to `FileSystem.documentDirectory` on import; never store raw URIs from the picker
- All AsyncStorage keys defined as constants in `storage/keys.ts`

## Hard Rules
- No Expo SDK APIs that require a custom dev client unless absolutely necessary
- Don't use React Navigation directly — expo-router only
- No backend, no auth, no cloud sync — local only for now

## Potential Pitfalls
- Image URIs from picker become invalid after app restart — always copy to document directory
- Version incompatibility — always use `npx expo install`
- AsyncStorage key collisions — centralize in `storage/keys.ts`

## Key Files
- `storage/keys.ts` — AsyncStorage key constants
- `storage/albumStorage.ts` — Album CRUD
- `storage/entryStorage.ts` — Entry CRUD with image management
- `hooks/useAlbums.ts` — Album state hook
- `hooks/useEntries.ts` — Entry state hook
- `types/index.ts` — TypeScript interfaces

This should help AI agents follow the project's conventions and avoid common pitfalls.