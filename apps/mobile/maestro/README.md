# Maestro E2E flows — Star Magic

Test scenarios for the auth/onboarding UI. Best run on an **iOS Simulator** or **physical
Android** (Maestro's physical-iOS support is experimental).

## Prereqs
1. Backend running + seeded:
   - `pnpm --filter @starmagic/api start` (Postgres dev on :5433)
   - seeded login user: `jerry@cosmos.com` / `cosmos123`
2. App installed on the target in **live mode**:
   ```bash
   cd apps/mobile
   EXPO_PUBLIC_API_MODE=live \
   EXPO_PUBLIC_API_URL=http://192.168.1.71:3000/api/v1 \
   npx expo run:ios          # → boots/installs on a simulator
   ```
   (mock mode also works for pure-UI flows: omit the EXPO_PUBLIC_* vars.)

## Run
```bash
export PATH="$PATH:$HOME/.maestro/bin"
maestro test apps/mobile/maestro            # whole suite
maestro test apps/mobile/maestro/02-login.yaml
maestro studio                              # interactive inspector
```

## Flows
| File | What it checks |
|---|---|
| `01-splash.yaml` | Splash renders ("Begin your journey", "Sign in", brand) |
| `02-login.yaml`  | Sign in → Login (prefilled, **live auth**) → reaches tab home |
| `03-register.yaml` | Navigate to Create account → register fields visible |

appId = `com.starmagic.app` (iOS) — for Android use `com.starmagichealing.infinityapp`.
