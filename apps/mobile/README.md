# Star Magic — Mobile (Expo React Native)

Premium rebuild of the Star Magic Healing app. **Clean Architecture**, **mock-first** (runs fully offline on fake data, flip one flag to hit a real API).

## Run
```bash
pnpm install                               # from the monorepo root
pnpm --filter @starmagic/mobile start      # Metro (dev client)
pnpm --filter @starmagic/mobile android    # build + install on device
```
The app is **mock-first** by default (`EXPO_PUBLIC_API_MODE=mock` in `.env`). MSW intercepts every request and serves fixtures, so the whole app is navigable with no backend. Set `EXPO_PUBLIC_API_MODE=live` + `EXPO_PUBLIC_API_URL=...` to use the real API — **no presentation/domain code changes**.

> Uses native modules (reanimated, svg, audio, video, blur, secure-store) → needs a **dev build**, not Expo Go.

## Architecture
```
src/
  app/                 # expo-router routes (thin; delegate to features)
    (auth)/ (onboarding)/ (tabs)/  + stack/modal routes
  core/                # config · di (composition root) · http (axios) · query · theme · i18n · realtime · storage · errors
  shared/ui/           # design-system components (Screen, GoldButton, Input, Icon, StarMark, Decor, StateViews…)
  shared/components/   # GlassTabBar, AIFab
  features/<feature>/
    domain/            # entities · repository interfaces · usecases  (pure TS, no React/axios)
    data/              # zod DTOs · mappers · datasources (remote) · repository impls (return Result)
    presentation/      # screens · hooks (react-query) · stores (zustand)
  mocks/               # MSW server · handlers/* · fixtures/* · scenarios (happy|empty|error|slow)
```
- **Dependency rule:** `presentation → domain ← data`. Domain depends on nothing. Presentation never imports `data/`.
- **State:** TanStack Query (server) + Zustand (auth/player/breath/cart/ai). Query hooks unwrap `Result` (throw on error); mutations return `Result`.
- **DI:** `core/di/container.ts` composition root → `useServices()`.
- **Design tokens & type** in `packages/ui` (Instrument Serif + Hanken Grotesk + Space Grotesk).

## Features (23 modules, ~53 screens)
auth · onboarding · home · library/content · player (audio) · playlist/vault · breath (pacer engine) · habits · challenges · leaderboard · nutrition · wellness · community · ai (The Seer) · events/workshops · commerce · subscription · payments · rewards · profile/settings/notifications · support · menu · courses (LMS).

## Verify
```bash
npx tsc --noEmit                       # type-check
npx expo export --platform android     # full bundle (import-graph) check
```
