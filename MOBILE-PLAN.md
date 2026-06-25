# Star Magic — Mobile Plan (Expo RN · Clean Architecture · Mock-first)

> Plan chi tiết riêng cho **mobile** (`apps/mobile`). Mục tiêu: **Clean Architecture** chuẩn + **lớp API mock sẵn có** để app chạy full bằng data giả từ commit đầu, sau này **lật cờ sang backend thật mà KHÔNG sửa tầng presentation/domain**.
> Tham chiếu tổng thể: `PLAN.md`. Design nguồn: `star-magic-premium` (claude.ai/design `d1302bb3…`).

---

## 1. Nguyên tắc thiết kế

1. **Clean Architecture, hướng phụ thuộc 1 chiều:** `presentation → domain ← data`. **Domain không phụ thuộc gì** (không React, không axios). Presentation chỉ biết **use-case + entity**, không bao giờ import thẳng `data/`.
2. **Mock-first, swap zero-cost:** mock ở **tầng network** (MSW) ⇒ `RemoteDataSource` + react-query là **code production thật** ngay từ đầu; bật/tắt mock = bật/tắt MSW + đổi `API_MODE`. Không có code "chỉ để demo" phải xoá sau.
3. **Contract là 1 nguồn sự thật:** mọi response định nghĩa bằng **zod schema** trong `packages/shared`; fixtures mock **validate qua chính schema đó** ⇒ khi backend thật lên, sai contract là fail ngay.
4. **Mọi state đều dựng đủ** (loading/empty/error/success + skeleton) — không để "thêm sau" (theo `no-defer-details`).
5. **Demoable mỗi phase:** kết thúc mỗi wave, app chạy được trên máy thật bằng mock.

---

## 2. Stack mobile (chốt)

| Mối quan tâm | Lựa chọn |
|---|---|
| Core | Expo SDK (mới nhất) + **expo-router** (file-based) + TypeScript strict |
| Server state | **TanStack Query** (cache/retry/offline-persist qua MMKV) |
| Client state | **Zustand** (auth, player, breath engine, cart, wizard, ui) |
| HTTP | **axios** + interceptors (auth refresh, error→AppError, trace id) |
| **Mock** | **MSW** (`msw/native`) cho REST · mock gateway cho WebSocket · stream URL giả cho media |
| Validation | **zod** (DTO + form) — chia sẻ qua `packages/shared` |
| Design system | `packages/ui`: `tokens.ts` (từ `tokens/*.css`) + fonts `expo-font` |
| Fonts | **Instrument Serif** (display) · **Hanken Grotesk** (UI) · **Space Grotesk** (số/timer) |
| Icons | **lucide-react-native** (thay `window.pIcon`) |
| Media | **react-native-track-player** (audio nền/lockscreen) · **expo-video** (HLS) |
| Payments | **react-native-purchases** (RevenueCat) + **@stripe/stripe-react-native** |
| Push | **expo-notifications** (+ FCM creds) |
| Storage | `expo-secure-store` (token) · `react-native-mmkv` (cache/kv) · **SQLite/WatermelonDB** (download offline) |
| Motion/SVG | **reanimated** + moti (+ reduced-motion) · `react-native-svg` (StarMark, geometry, starfield) |
| i18n | **i18next** + `expo-localization` |
| Test | jest + RN Testing Library (unit/component) · **Maestro** (E2E, chạy trên mock = tất định) |
| Build | **EAS Build/Submit** + **EAS Update** (OTA) |

---

## 3. Cấu trúc thư mục

```
apps/mobile/
├─ app/                       # expo-router — CHỈ routing, mỏng, gọi screen ở features
│  ├─ _layout.tsx             # Providers: Fonts gate · Theme · Services(DI) · QueryClient · Mock boot
│  ├─ (auth)/                 # splash, walkthrough, login, register, otp, forgot, set-password
│  ├─ (onboarding)/           # steps, guide-select, plans, plan-detail
│  ├─ (tabs)/                 # _layout = GlassTabBar + AI FAB; home, explore, plans★, saved, profile
│  ├─ session/[id].tsx  player.tsx  breath/  habit/  challenge/  events/  commerce/ ...
│  └─ +not-found.tsx
└─ src/
   ├─ core/                   # cross-cutting, KHÔNG chứa business logic
   │  ├─ config/   env.ts (API_MODE, API_URL), feature-flags.ts
   │  ├─ di/       container.ts (composition root) · services.context.tsx · index.ts
   │  ├─ http/     client.ts (axios) · interceptors.ts
   │  ├─ realtime/ gateway.ts (interface) · socket.gateway.ts · mock.gateway.ts
   │  ├─ theme/    tokens.ts · typography.ts · ThemeProvider.tsx · useTheme.ts
   │  ├─ storage/  secure.ts · kv.ts (mmkv)
   │  ├─ errors/   app-error.ts · result.ts (Result<T,E>)
   │  ├─ i18n/     · analytics/ · logger/
   │  └─ query/    query-client.ts · keys.ts · persister.ts
   ├─ shared/
   │  ├─ ui/        # design-system primitives (=> packages/ui re-export)
   │  └─ components/ ScreenHeader · GlassTabBar · AIFab · Starfield · SacredGeometry · StateViews(Empty/Error/Loading)
   ├─ features/
   │  └─ <feature>/
   │     ├─ domain/        entities/ · repositories/(interface) · usecases/
   │     ├─ data/          dto/(zod) · mappers/ · datasources/(remote|local|mock) · repositories/(impl)
   │     ├─ presentation/  screens/ · components/ · hooks/(react-query bind) · stores/(zustand)
   │     └─ index.ts       # public surface: screens + provider wiring
   └─ mocks/
      ├─ server.ts          # MSW setup + start (mock mode)
      ├─ scenarios.ts       # toggle latency / empty / error / slow-network
      ├─ handlers/<feature>.handlers.ts
      ├─ fixtures/<feature>.fixtures.ts
      └─ factories/         # faker, seed cố định
```

**Ép ranh giới layer bằng lint** (`eslint-plugin-boundaries` / `import/no-restricted-paths`):
`presentation` ⟂ không import `data`; `domain` ⟂ không import `react`/`axios`/`data`/`presentation`. Vi phạm = lỗi CI.

---

## 4. Các tầng Clean Architecture (idiom React/RN)

**Domain** (thuần TS, test được không cần RN):
- `entities/` — kiểu nghiệp vụ (vd `Session`, `User`, `HabitStreak`). Không phải DTO.
- `repositories/` — **interface** (port). Vd `HomeRepository { getFeed(): Promise<Result<HomeFeed>> }`.
- `usecases/` — 1 hành động nghiệp vụ = 1 hàm/class nhận repo qua tham số. Vd `getHomeFeed(repo)`.
- `result.ts` — `Result<T> = { ok: true, value: T } | { ok: false, error: AppError }` (không throw xuyên tầng).

**Data** (hiện thực port):
- `dto/` — **zod schema** mô tả đúng JSON API. `type XxxDto = z.infer<typeof XxxSchema>`.
- `mappers/` — `dto → entity` (và ngược lại cho request).
- `datasources/` — `*.remote.ts` (axios), `*.local.ts` (mmkv/sqlite cache), `*.mock.ts` (chỉ cho phần MSW không phủ: realtime/stream).
- `repositories/*.impl.ts` — orchestrate datasource + map + cache, trả `Result`.

**Presentation**:
- `screens/` — UI thuần (port từ premium .jsx), nhận data từ hook.
- `hooks/` — bind use-case vào **react-query** (`useQuery`/`useMutation`). Vd `useHomeFeed()`.
- `stores/` — **zustand** cho state cục bộ/khó cache (player, breath timer, cart, wizard).
- `components/` — sub-component của feature.

---

## 5. Lớp Mock API "sẵn có" (trọng tâm)

### 5.1 Cơ chế
- **REST → MSW** (`msw/native`). `RemoteDataSource` gọi `client.get('/home/feed')` y như production; ở **mock mode** MSW chặn request đó và trả fixture. ⇒ **không có data source giả song song**; code data/presentation là thật 100%.
- **WebSocket (community/AI/live) → `MockRealtimeGateway`** sau interface `RealtimeGateway` (DI chọn theo `API_MODE`).
- **Media stream → URL giả**: mock trả link tới audio/video bundle sẵn (`assets/audio/default.m4a`, HLS demo) để player chạy thật.
- **Cờ:** `EXPO_PUBLIC_API_MODE = 'mock' | 'live'` (mặc định `mock`). `live` ⇒ không start MSW + dùng `EXPO_PUBLIC_API_URL` thật.
- **Boot:** trong `app/_layout.tsx`, nếu mock mode thì `await startMockServer()` trước khi render (gate).

> Fallback nếu MSW vướng trên RN: `axios-mock-adapter` (cùng triết lý — chặn ở tầng HTTP, data/presentation không đổi).

### 5.2 Fixtures & scenarios
- `fixtures/<feature>.fixtures.ts` — data mẫu **đúng schema zod** (validate khi load; sai = ném ở dev).
- `factories/` — `faker` + **seed cố định** để E2E tất định; sinh volume (list dài, phân trang).
- `scenarios.ts` — toggle runtime: `latency` (vd 400ms), `empty`, `error`, `slow/offline`, `auth-expired` ⇒ dựng & QA **mọi state** của mọi màn (khớp `no-defer-details`).

### 5.3 Đổi sang backend thật
1. Backend xuất **OpenAPI** → sinh lại types, đối chiếu zod.
2. Đặt `API_MODE=live` + `API_URL`. Tắt MSW.
3. Repo/usecase/hook/screen **không đổi 1 dòng**. Test contract (zod parse response thật) bắt lệch.

---

## 6. Dependency Injection (composition root)

Không dùng DI framework nặng. **Factory + React Context**:

```ts
// core/di/container.ts — composition root
export function buildContainer(deps: { http: AxiosInstance; realtime: RealtimeGateway }) {
  const home = new HomeRepositoryImpl(new HomeRemoteDataSource(deps.http));
  const auth = new AuthRepositoryImpl(new AuthRemoteDataSource(deps.http), secureStorage);
  // …mỗi feature 1 repo
  return {
    home:  { getFeed: () => getHomeFeed(home) },
    auth:  { login: (c) => login(auth, c), refresh: () => refreshSession(auth) },
    // …usecases gom theo feature
  };
}
export type Services = ReturnType<typeof buildContainer>;
```
```ts
// presentation dùng:
const { home } = useServices();        // từ ServicesProvider (context)
const q = useQuery({ queryKey: qk.home.feed, queryFn: home.getFeed });
```
- `ServicesProvider` build container 1 lần (nhớ `API_MODE` để chọn realtime gateway). Test = build container với repo giả/in-memory.
- (Tuỳ chọn) `tsyringe` nếu muốn decorator DI — nhưng factory đủ & nhẹ cho RN.

---

## 7. Map state: react-query ⟷ zustand

| Loại | Công cụ | Ví dụ |
|---|---|---|
| Server data (đọc/ghi qua API) | **react-query** qua use-case | feed, library, orders, profile, posts |
| Phiên/đăng nhập | **zustand** `authStore` + SecureStore token | status: `unauth/auth/expired` |
| Player audio | **zustand** `playerStore` (sync track-player) | nowPlaying, position, queue |
| Breath engine | **zustand** `breathStore` (timer tick) | phase in/hold/out, cycle |
| Cart / wizard onboarding | **zustand** | cartItems, step |
| Offline | react-query persist (MMKV) + SQLite cho download | |

Query keys tập trung `core/query/keys.ts`. Mutation `onSuccess` → `invalidateQueries`.

---

## 8. Design system → `packages/ui`

- `tokens.ts` sinh từ `tokens/{colors,typography,spacing}.css`: navy/gold/sage/teal/parchment, scale 4px, radii (xl 28, 2xl 36, pill), shadow ấm, motion (ease-spring, dur 140/240/420). CSS var `--grad-gold`/`--grad-cosmos` → object gradient cho `expo-linear-gradient`.
- **Fonts** qua `expo-font`: Instrument Serif, Hanken Grotesk, Space Grotesk. Map: `font-serif`→display heading (italic), `font-sans`→UI, `font-grotesk`→eyebrow/số.
- **Component kit** (port từ `components/*` + premium): `StarMark`, `Logo`, `Button`, `GoldButton`, `IconButton`, `Badge`, `Avatar`, `Input`, `Switch`, `SegmentedControl`, `Checkbox`, `Card`, `CategoryTile`, `SessionCard`, `ProgressRing`, `StatChip`, `TabBar(GlassNav)`, `TopBar(ScreenHeader — KHÔNG divider đáy)`, `EyebrowTitle`, `StoryRing`, `PlanCard`, `FeedPost`, `BreathOrb`, `Starfield`, `SacredGeometry`.
- **Pattern dịch:** mỗi premium `.jsx` (inline style + CSS var + `go()`) → RN screen (StyleSheet/styled + theme token + `router.push`). `window.pIcon`→`lucide-react-native`; `window.imgURL`→`expo-image` (asset/remote); `window.pStarfield/pGeometry`→component SVG.

---

## 9. Navigation (expo-router)

```
(auth):       splash → walkthrough → login ⇄ register → otp → forgot/set-password
(onboarding): steps(1..n) → guide-select → plans → plan-detail
(tabs):       home · explore(library) · ★plans(subscription) · saved(community) · profile   + AI FAB (guide) + ☰ side-menu
stack/modal:  session/[id] · player(modal,dark) · breathlist · breath/[type] · breath/session ·
              meditations · category/[cat] · content/[id] · blog/[id] ·
              habit · habit/[id] · challenge · challenge/[day] · leaderboard ·
              meal · nutrition · exercise · yoga ·
              community/thread/[id] · guide(AI, sheet) ·
              events · events/[id] · workshops · live-call · commerce(cart/checkout) ·
              playlist · playlist/[id] · vault/[id] · downloads ·
              subscription · payment · rewards · magic-coins ·
              profile/edit · settings · change-password · delete-account · notifications · support(faq/terms/privacy) ·
              courses · courses/[id] · lesson/[id]   (LMS)
```
- `(tabs)/_layout.tsx` render **GlassTabBar** custom (star giữa) + **AIFab** + nút ☰. Deep-link + `router.push(name, params)` thay cho `go()`.

---

## 10. Catalog feature (full parity)

`auth · onboarding · home · library(content/category/meditations/blog) · player(playlist/vault/downloads) · breath · habits(challenges) · nutrition(meal/exercise/yoga) · community · ai-seer · events(workshops/live) · commerce(cart/orders/products) · subscription(payments) · rewards(coins/leaderboard) · profile(settings/notifications/support) · lms(courses)`

Mỗi feature = 1 module theo cấu trúc §3, có: entities, repo interface, usecases, dto+mapper, remote datasource, repo impl, screens, hooks, (stores nếu cần), **mock handlers + fixtures**.

---

## 11. Hai "vertical slice" mẫu (chuẩn để nhân bản)

### 11.1 Auth · Login
```
features/auth/
  domain/entities/{user.ts, session.ts, credentials.ts}
  domain/repositories/auth.repository.ts        // login(c): Promise<Result<Session>>; refresh(); requestOtp()
  domain/usecases/{login.ts, refresh-session.ts, request-otp.ts, reset-password.ts}
  data/dto/{login.request.ts, session.dto.ts}   // zod
  data/mappers/session.mapper.ts
  data/datasources/auth.remote.ts               // POST /auth/login
  data/repositories/auth.repository.impl.ts     // + lưu token SecureStore
  presentation/screens/login.screen.tsx         // port LoginPremium.jsx (field, social Apple/Google, forgot, register)
  presentation/hooks/use-login.ts               // useMutation -> usecase -> set authStore
  presentation/stores/auth.store.ts             // zustand: {status, user}
mocks/handlers/auth.handlers.ts                 // POST /auth/login -> 200 session | 401 scenario
mocks/fixtures/auth.fixtures.ts
```
```ts
// domain (thuần): không React, không axios
export interface AuthRepository { login(c: Credentials): Promise<Result<Session>>; }
export const login = (repo: AuthRepository, c: Credentials) => repo.login(c);
// presentation hook:
export function useLogin() {
  const { auth } = useServices(); const set = useAuthStore(s => s.setSession);
  return useMutation({ mutationFn: auth.login, onSuccess: r => r.ok && set(r.value) });
}
// mock handler:
http.post('*/auth/login', async () => HttpResponse.json(SessionSchema.parse(sessionFixture)));
```

### 11.2 Home feed (khớp đúng `HomePremium.jsx`)
```
features/home/
  domain/entities/{home-feed.ts, featured.ts, continue-item.ts, quiet-practice.ts}
  domain/repositories/home.repository.ts        // getFeed(): Promise<Result<HomeFeed>>
  domain/usecases/get-home-feed.ts
  data/dto/home-feed.dto.ts (zod) · mappers · datasources/home.remote.ts (GET /home/feed) · repositories/home.repository.impl.ts
  presentation/screens/home.screen.tsx          // hero "Frequency Spa", continue, rail "For your evening", quiet practices
  presentation/components/{HeroCard, ContinueCard, SessionRail, QuietPracticeRow}
  presentation/hooks/use-home-feed.ts
mocks/handlers/home.handlers.ts · mocks/fixtures/home.fixtures.ts
```
```ts
// fixture phản chiếu data design đã đọc:
export const homeFeedFixture: HomeFeedDto = {
  greetingName: 'Jerry',
  featured: { id:'freq-spa', kicker:"TODAY'S FREQUENCY", title:'Frequency Spa',
              subtitle:'A 30-minute sound bath…', duration:'30 min', live:true, image:'med-garden' },
  continue: { id:'pineal', title:'Pineal Awakening', minutesLeft:14, progress:0.62, image:'med-yoga' },
  rail: [ {id:'garden', kicker:'SLEEP', title:'The Magical Garden', meta:'52 min', image:'med-garden'},
          {id:'sun', kicker:'FOCUS', title:'Inner Sun', meta:'15 min', image:'med-mandala'},
          {id:'aura', kicker:'HEAL', title:'Aura Cleanse', meta:'22 min', image:'med-yoga'} ],
  quietPractices: [ {icon:'Wind', title:'Breathwork', meta:'6 sessions', route:'breathlist'},
                    {icon:'Sparkles', title:'Light Language', meta:'12 transmissions', route:'session'},
                    {icon:'HandHeart', title:'Remote Healing', meta:'Book a healer', route:'session'} ],
};
```

---

## 12. Cross-cutting
- **Errors:** `AppError {kind: network|auth|validation|server|unknown, message, cause}`; interceptor map HTTP→AppError; UI hiển thị qua `StateViews`.
- **Config/env:** `EXPO_PUBLIC_API_MODE`, `EXPO_PUBLIC_API_URL`, feature flags. `app.config.ts` đa môi trường (dev/staging/prod).
- **Theme:** `ThemeProvider` + `useTheme()`; light parchment + dark navy theo từng màn (status-bar tone như router premium đã định: home=light, player/library/profile=dark…).
- **i18n + a11y + reduced-motion** bật từ đầu (đa ngôn ngữ như app cũ).

## 13. Test
- **Unit:** usecases + mappers + repo (inject in-memory datasource).
- **Contract:** zod parse mọi fixture (và sau này response thật).
- **Component:** RN Testing Library cho screens (mọi state).
- **E2E Maestro** chạy ở **mock mode** ⇒ tất định; mỗi flow chính 1 kịch bản (auth, home→player, breath, habit, community, checkout, subscription).

## 14. Lộ trình mobile (mỗi phase chạy được trên mock)
| Phase | Nội dung | DoD |
|---|---|---|
| **M0 Foundations** | monorepo · expo+router skeleton · `packages/ui`(tokens+fonts+~25 comp) · core(http/di/theme/i18n/storage/errors/query) · **MSW + fixtures + scenarios** · import `design-ref/` | App boot splash→login(mock)→tabs shell themed; lint boundaries xanh |
| **M1** | Auth + Onboarding (+ guide-select, plans) — *slice mẫu* | Login/register/otp/forgot chạy mock, token SecureStore |
| **M2** | Home + Library + Player (track-player audio nền + video) | Phát audio nền thật trên máy; list/detail mock |
| **M3** | Breathwork engine (pyramid/fire/dna/pineal + custom timer) | Timer/animation khớp design, log session |
| **M4** | Habits + Challenges + Nutrition | Streak/challenge/meal mock |
| **M5** | Community + AI Seer (mock WS + Claude stream giả) | Feed/thread/like/report; chat stream coins |
| **M6** | Events + Workshops + Commerce (cart/checkout) | Booking + giỏ/đơn mock |
| **M7** | Subscription + Payments (RevenueCat/Stripe **sandbox**) + Rewards/Leaderboard | Paywall + entitlement (sandbox), coins |
| **M8** | Profile + Settings + Notifications(push) + Support | Edit/change-pw/delete; push expo |
| **M9** | LMS (courses/lessons/progress) | Khoá học + tiến độ mock |
| **M10 Hardening** | offline · i18n · a11y · perf · **E2E** · swap mock→live integration | Tất cả flow E2E xanh; bật `live` chạy được khi BE sẵn |

## 15. Quy ước
- File kebab-case; component PascalCase; hậu tố `*.usecase.ts / *.repository.ts / *.dto.ts / *.store.ts / *.screen.tsx`.
- Barrel `index.ts` mỗi feature chỉ export **screens + provider** (giấu data layer).
- TS strict, no `any`; zod cho mọi input ngoài; Result thay vì throw xuyên tầng.
- **DoD mỗi màn:** khớp design (đủ state) · wired use-case · fixtures đủ state · a11y + reduced-motion · test · chạy máy thật.

## 16. Cần xác nhận để bắt đầu M0
1. **Mock = MSW** (khuyến nghị) hay `axios-mock-adapter`?
2. **DI = factory + context** (khuyến nghị) hay `tsyringe`?
3. Có thêm yêu cầu nào về **offline/đa ngôn ngữ** ngay từ M0 không (app cũ có đa ngôn ngữ)?

> Bạn duyệt là tôi bắt đầu **M0** (chỉ dựng nền + 1 slice Auth/Home chạy mock), chưa đụng các phase sau.
