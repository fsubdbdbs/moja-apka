@AGENTS.md

# Helios — Claude context

Premium mobile app for **safe tanning / sun-exposure management / beach lifestyle**.
Built module-by-module from a fixed "Master Prompt": **44 modules across 5 groups**.
The user approves each group before coding begins ("Proceed to Group N").

## Stack (decided, in place)
- **Expo SDK 57**, React Native 0.86, React 19, TypeScript (strict).
- **Expo Router v57** (file-based, typed routes) — routes live only in `src/app/`.
- **NativeWind v4** for utilities + **TS design tokens** (`src/theme`) for colors/gradients/glass/motion.
- **Reanimated 4** (+ worklets) for all animation. Glass = `expo-blur` + fills.
- **Zustand** (local state) · **TanStack Query** (server state) · **MMKV v4** (sync KV, `createMMKV`).
- **Supabase** (auth/db/storage) · **i18n** (react-i18next, EN + PL).
- **Workflow: Expo Dev Client + EAS** (NOT Expo Go) — needed for Live Activities, sensors, wearables, haptics.

## Architecture rules
- `src/app/` = screens + layouts ONLY. All logic in `src/features`, `src/lib`, `src/store`, `src/theme`.
- Every color comes from `src/theme/themes.ts` so the Light/Dark switch is total.
- "No static widgets": dashboard tiles are `GlassCard`s that open `Sheet` deep-dives.
- Path alias `@/*` → `src/*`. `example/` (template reference) is excluded from tsconfig.

## Status — 🎉 ALL 5 GROUPS DONE (44/44 modules)
- ✅ **Group 1 — Foundation & User Management (modules 1–10): DONE.**
- ✅ **Group 2 — Core Beach Experience (modules 11–18): DONE.**
- ✅ **Group 3 — Sun Science & Environment (modules 19–25): DONE.**
- ✅ **Group 4 — Health, Skin & Protection (modules 26–34): DONE.**
- ✅ **Group 5 — Integrations & Extras (modules 35–44): DONE.**

**Deferred (do NOT do until all 5 groups done):** write an ELI5 guide to build an
unsigned `.ipa` via EAS Build **without an Apple Developer account**, for sideloading
via a 3rd-party signer (Signulous/MapleSign). Full context in `AGENTS.md`.

### Group 1 module → file map
| # | Module | Where |
|---|--------|-------|
| 1 | Auth (Email/Apple/Google) | `features/auth/*`, `store/auth.store.ts`, `app/(auth)/*` |
| 2 | Cloud sync | `lib/supabase/*`, auth store session listener |
| 3 | Logbook & history | `features/sessions/*`, `app/(tabs)/logbook.tsx`, `app/session/[id].tsx` |
| 4 | Tanning calendar | `features/calendar/MonthCalendar.tsx`, `app/(tabs)/calendar.tsx` |
| 5 | Onboarding (skin+weight) | `features/onboarding/skinTypes.ts`, `store/profile.store.ts`, `app/(onboarding)/*` |
| 6 | Localization & units | `lib/i18n/*`, `lib/format/units.ts`, `store/settings.store.ts`, `app/settings/units.tsx` |
| 7 | In-app purchases | `lib/purchases/*` (mock), `app/paywall.tsx` |
| 8 | Data export & GDPR | `app/settings/privacy.tsx` |
| 9 | **Dynamic theme switcher** | `src/theme/*`, `components/ui/ThemeToggle.tsx` |
| 10 | Support & feedback | `app/settings/support.tsx` |

### Group 2 module → file map (Active Session opens via central FAB → `app/session/active.tsx`)
| # | Module | Where |
|---|--------|-------|
| — | Session engine (timers/SED/flip/SPF) | `features/session/activeSession.store.ts` + `SessionTicker.tsx` (global 1s tick in root layout) |
| 11 | Offline mode | engine derives all timing from wall-clock timestamps; zero network |
| 12 | High-contrast beach mode | `features/session/components/BeachModeView.tsx` (OLED black, giant yellow type) |
| 13 | Giant pause/resume | active screen + beach view; `pause()/resume()` keep session alive |
| 14 | Flip timer/rotator | `components/FlipRotator.tsx` + `haptics.flipAlarm()` (heavy pulse sequence) |
| 15 | Voice prompts | `lib/voice.ts` (expo-speech, i18n-aware, gated by `settings.voice`) |
| 16 | Towel/sand wash-off | `washOff()` → SPF 0 + "reapply" voice; `reapplySpf()` restores |
| 17 | Group sync (QR) | `components/GroupSyncSheet.tsx` — QR encodes ABSOLUTE start+schedule; expo-camera scan |
| 18 | Soundscapes | `components/SoundscapeSheet.tsx` — expo-audio looping (demo streams; swap for local files) |

Group 2 deps added: `expo-speech`, `expo-audio`, `expo-camera` (+ camera plugin/perms in app.json),
`react-native-svg`, `react-native-qrcode-svg`. New setting: `voice`.

### Group 3 module → file map (all on the Dashboard `app/(tabs)/index.tsx`)
Domain: `features/sun/` (`api.ts` [Open-Meteo], `location.ts` [expo-location], `types.ts`, `solar.ts`
[suncalc], `uv.ts`, `sun.store.ts`, `SunLoader.tsx`). Rule: every tile is a `GlassCard` opening a
`Sheet` deep-dive. **Data is REAL** — GPS + Open-Meteo (no key); `mockData.ts` was deleted.
| # | Module | Where |
|---|--------|-------|
| 19 | Interactive UV dashboard | `components/UVIndexCard.tsx` + `UVDetailSheet.tsx` + `UVChart.tsx` (**Skia** curve) |
| 20 | Environment/cloud compensation | `components/EnvironmentCard.tsx` (Direct/Tree/Glass → UV multiplier + note) |
| 21 | Wind-masking alert | `components/WindMaskingCard.tsx` (glowing red, conditional) |
| 22 | Solar noon calculator | `components/SolarNoonCard.tsx` (suncalc + live countdown) |
| 23 | Shade comparison tool | `components/ShadeScannerCard.tsx` (camera + 3s scan → mock density %) |
| 24 | Sun alignment tracker | `components/SunAlignmentCard.tsx` (Magnetometer compass vs sun azimuth) |
| 25 | "Best days" prediction | `components/BestDaysStrip.tsx` (horizontal 7-day, optimal highlighted) |

Group 3 deps added: `@shopify/react-native-skia`, `expo-sensors`, `suncalc` (+`@types/suncalc`).

## v1.1 — Real data + Android UI fixes (post first Android build)
- **Real data:** `features/sun/mockData.ts` DELETED → `api.ts` (Open-Meteo, no key) + `location.ts`
  (expo-location, GPS, Gdynia fallback). `SunLoader` (root) fetches on launch. Session engine
  (`activeSession.store`) samples the real UV curve (`useSun.currentUV()`) + uses the real device clock.
- **Android blur fallback:** `GlassView` uses `theme.glass.androidFill` (near-opaque) + `experimentalBlurMethod`
  on Android; `Sheet` uses `theme.glass.sheet` (near-opaque) so bottom-sheet text never bleeds through.
- **Scroll/padding:** `Screen` tab-bar inset bumped to 140 so content clears the floating FAB.
- **Interactive UV chart:** `UVChart` now has `Gesture.Pan()` scrubbing (drag the dot along the curve).
- **Font clipping:** timer texts (active session + beach mode) given explicit `lineHeight` + `includeFontPadding:false`.
Deps added: `expo-location` (+ plugin). Location permission string in app.json.

## v1.2 — Android bug fixes (second Android build)
- **App stuck on splash on 2nd launch (CRITICAL):** the route guard only sent users into `(tabs)`
  from the auth/onboarding groups. A returning, onboarded user boots on `app/index.tsx` (no group) →
  no redirect → infinite spinner. Fix: guard now treats "no group" as root and redirects to `(tabs)`.
- **Tiles too small / right column cut off / uneven:** `GlassCard` was applying the caller's `style`
  (flex/margins) to the inner `GlassView` instead of the outer Pressable, so row cards didn't split
  50/50. Fixed — layout style now on the wrapper, `GlassView` given `flex:1` clip so cards stretch to
  equal height and fit fully on screen (Tools grid, Solar Noon + Start row, etc.).
- **Weekdays in English:** wired date-fns `setDefaultOptions({ locale })` (pl/enUS) in `lib/i18n`, so
  all `format()` output localises with the app language.
- **Solar Noon unclear:** card now shows "Highest UV today: X" + a plain-language explanation; sheet
  lists peak UV.
- **Environment card overflow:** segmented control uses short labels (Sun/Tree/Glass) + `numberOfLines`.

## v1.3 — GlassView padding architecture + header clipping
- **GlassView** now splits the caller `style`: LAYOUT props (flex/size/margins) go on the outer shadow
  view; padding/gap/flex-direction/background go on an inner content wrapper rendered ON TOP of the
  blur. Result: the frosted glass fills the whole card and content is properly inset — fixes headers
  ("Otoczenie", "Nawodnienie", "W co się ubrać") whose text touched/exceeded the card edge.
- Header rows (Hydration/Clothing) use `numberOfLines={1}` + `flex`/`textAlign` so the right-hand
  text ellipsizes instead of overflowing.
- Dashboard "Start session" tile downsized to `subtitle` so "Rozpocznij sesję" fits a half-width card.
- **Rule for future:** on `GlassView`, put flex/margin on the wrapper via `style`; padding just works
  (routed to the inner content wrapper). Don't wrap GlassView content in your own big padded View.

## v1.4 — Product scanner + session/UX polish
- **NEW: Product (food) scanner — Yuka-style** (`features/food/` + `app/tools/product-scanner.tsx`).
  Barcode → **Open Food Facts** (free, no key) → 1–100 score + verdict, Negatives (additives, sugar,
  calories, sodium) & Positives (fiber, protein) with colored dots. Replaced the old thin SPF scanner
  (deleted `spf-scanner.tsx` + `spfScan.ts`); dashboard tile now opens `/tools/product-scanner`.
- **Session setup:** added "No flips" (1 segment) option + a **custom-minutes** input (not just presets).
  `labels` handles the 1-segment "Whole body" case.
- **UV chart scrub** now shows the time in **10-minute steps** (e.g. 13:40) instead of whole hours.
- **Solar Noon** card title fits (adjustsFontSizeToFit); **Paw Safety** PL title shortened to "Ochrona łap".
- **Typed-routes note:** `.expo/types` is generated by `expo start`, NOT `expo export`. After renaming a
  route, tsc may complain against the stale union — delete `.expo/types` (regenerates on next start/build).

## v1.5 — App icon, scanner fix, safe-time
- **App icon** = the sun-on-black logo, generated as vector→PNG (`assets/images/icon.png` +
  `icon-foreground.png`, rendered via a throwaway `sharp` script). `app.json`: removed the iOS
  `expo.icon` override, adaptive icon → black bg + sun foreground, splash → black bg + sun.
- **Product scanner "always not found" fixed:** switched Open Food Facts to the stable `v0` endpoint
  and made the found-check tolerant (`status===1 || 'success' || product has name/nutriments`).
- **UV number clipping** in the UV sheet fixed (lineHeight + includeFontPadding).
- **NEW: suggested safe sun time** — `features/health/safeExposure.ts` (`sedLimit / (UV × 0.021)`),
  shown as a dashboard `SafeTimeCard` and as a "Suggested: X min" tap in the session setup.

## v2.0 — "Juice" + performance + cleanup pass (feature-locked polish)
**Performance/battery:**
- `GlassView` skips `BlurView` entirely on Android (the near-opaque `androidFill` covered it — it was
  pure GPU waste). iOS keeps real blur.
- `app/session/active.tsx` restructured: helper components moved to module level (inline definitions
  were REMOUNTING their subtrees every 1s tick), per-second UI isolated into memoized blocks
  (`TimerBlock`, `FlipSection`, `HealthStrip`, `StatChips`) with narrow Zustand selectors; the parent
  subscribes only to slow fields + stable actions.
- `SolarNoonCard` interval 1s → 30s (minute-precision countdown text).
- Infinite `withRepeat` loops now run only while visible: WindMasking glow mounts conditionally,
  scan lines (`ShadeScannerCard`, `skin-scan`) animate only during `phase==='scanning'` (+`cancelAnimation`).
- All `useSun()` whole-store destructures → per-field selectors.
**Juice:**
- **Full Light/Dark crossfade**: `GlassView` fill/border and `Text` colors interpolate on the theme
  `progress` shared value (`interpolateColor`, ~520ms) — the whole UI dissolves, not just the background.
  `Text` opts out when an explicit `style.color` is passed (UV colors etc. always win).
- `components/motion/BouncyPressable.tsx` — one press-spring + haptic for ListRow, Best Days tiles,
  session chips/actions/toggles, pause button.
- Haptic signatures: `haptics.sessionStart()` (rising double) fired in engine `start()`,
  `haptics.celebrate()` (success + soft tail) fired in `stop(save)` on a saved session.
**Cleanup:**
- `components/motion/ReText.tsx` isolates the animated-text TextInput trick (UVChart `as any` gone).
- `IconName` used everywhere (no more `Parameters<typeof Icon>[0]['name']`); `Photosensitizer.icon`
  typed; dead `EnvironmentInfo.icon` and `theme.colors.card` removed.
- Deleted: `example/`, `assets/expo.icon`, all unused template assets (only favicon/icon/icon-foreground
  remain), dead `reset-project` npm script, `example` tsconfig exclude.

## v2.1 — Module 41 pivot: barcode → AI Ingredient Scanner (OCR)
- **Scrapped** the barcode/Open Food Facts approach (Polish cosmetics missing from DBs → constant
  "not found"). Deleted `features/food/` + `app/tools/product-scanner.tsx` + `food`/`spfScanner` i18n.
- **New:** `app/tools/inci-scanner.tsx` — photograph the INCI list on the bottle → **on-device OCR**
  via `@react-native-ml-kit/text-recognition` (`TextRecognition.recognize(uri)`) → local keyword
  engine `features/inci/analyze.ts` (case-insensitive; normalizes hyphenated line-breaks so
  "octo-\ncrylene" still matches). RED: oxybenzone/octinoxate/octocrylene/homosalate/avobenzone/
  paraben/peg-. GREEN: zinc oxide/titanium dioxide. Verdicts: mineral ("Reef Safe & Skin Safe") /
  chemical / toxic. Failsafe when OCR text < 25 chars → "couldn't read" retry screen.
- Flow: camera+instruction → captured photo with gated Reanimated scan line (min 1.4s) → verdict
  banner + red/green ingredient chips. Dashboard tile → `/tools/inci-scanner` (flask icon).
- **Native module added** → next test on device requires a fresh EAS build (not OTA). No config plugin
  needed (autolinked); ships TS source (`main: index.ts`) — Metro handles it.

## v2.2 — Deep Cosmetic Analyzer (Yuka-style upgrade of Module 41)
- `features/inci/analyze.ts` rebuilt around **rules**: each ingredient has an id (= i18n suffix
  `inci.ing.<id>`), keywords (incl. INCI synonyms like benzophenone-3), severity, score delta and an
  optional `topPenalty`. **Score starts at 100**, red filters subtract (−8…−20), soothing/mineral add
  (+3…+10), clamp 1–100. `scoreBand()` → green ≥75 / orange ≥45 / red.
- **Concentration analysis**: OCR text split on commas into the ordered INCI array; `alcohol denat`
  (NOT fatty cetyl/stearyl alcohols) and `parfum/fragrance` in the first 5 positions trigger the
  "high concentration" warning + extra penalty. Water/aqua as ingredient #1 → info finding (no delta).
- **Rich content**: every finding maps to i18n `name/impact/tip` (15 ingredients × EN+PL).
- **UI**: verdict screen = `TimerRing` reused as a 1–100 score gauge (colored by band) + verdict
  label/desc + **expandable glass FindingCards** (severity dot, matched keyword, #position, ±delta;
  tap → FadeIn impact + tip + optional high-concentration banner). Cards are module-level (v2.0 rule).
- **JSON gotcha:** Polish typographic quotes in locale strings must be „…” — a straight `"` inside
  a value breaks the JSON (hit this 3×).

## v2.3 — Summary, score caps & buy banner (INCI scanner)
- **Verbal summary** (`buildSummary` in `analyze.ts`): rule-based 2–3 sentences from i18n templates
  (`inci.sum.*`) — protection base (mineral/chemical/mixed/**no UV filters at all**), soothing extras,
  additives to watch (with "high on the list" marker) or a clean bill. Rendered in a glass card under
  the gauge. Universal factual tone (user's choice). Green ingredient impacts rewritten to a warm
  "great that it's here — thanks to it…" tone (EN+PL).
- **Score caps (bug fix):** green bonuses could mask penalties and clamp back to a perfect 100
  (e.g. zinc+titanium+aloe +22 vs fragrance −6). Now: any red finding → cap 40, any orange → cap 90,
  clean → 100. A 100 means a genuinely clean label; caps keep gauge color consistent with the verdict.
- **Buy / Don't buy banner** at the top of the verdict (`shouldBuy`, threshold 60): green
  "Kupuj" / red "Nie kupuj" glass banner above the gauge.
- i18next typing gotcha: passing `t` into a `(key, params) => string` callback needs
  `String(t(k, p as never))` — TFunction's return union isn't assignable to `string`.

## v2.4 — INCI scanner crash fix + hard "don't buy" rule
- **Native crash on scan (fixed):** ML Kit's Android `InputImage.fromFilePath` decodes the FULL
  camera bitmap; a 12MP photo throws `OutOfMemoryError` (not caught by the native `try/catch`, so JS
  `try/catch` can't help either) → whole app closes. Fix: `expo-image-manipulator` `manipulateAsync`
  downscales to 1400px width before `TextRecognition.recognize`. Capture quality 0.9 → 0.7.
  (New native dep → needs a fresh EAS build.)
- **`shouldBuy` now takes the analysis, not the score:** ANY red (toxic) ingredient forces
  "don't buy" regardless of the number — a good soothing-agent score can't excuse a reef-killer.

### Group 4 module → file map (domain `features/health/`)
| # | Module | Where |
|---|--------|-------|
| 26 | AI skin type scan | `app/health/skin-scan.tsx` (camera + Reanimated scan line → random Fitzpatrick → saves to profile) |
| 27 | Non-linear safe exposure | `features/session/activeSession.store.ts` (`sedLimit` per skin type, live UV drift, `safeSecondsRemaining`) |
| 28 | Vitamin D estimator | `features/health/vitaminD.ts` + card/sheet in `app/session/[id].tsx` |
| 29 | SPF degradation | `activeSession.store.ts` `currentSpf()` (2h at UV6, faster in strong UV) + bar in `app/session/active.tsx` |
| 30 | Med interaction analyzer | `features/health/medications.store.ts` + `app/health/medications.tsx` (any on → 0.5× sedLimit) |
| 31 | Body mapping | `features/health/bodyMap.store.ts` + `components/BodyDiagram.tsx` (SVG) + `app/health/body-map.tsx` |
| 32 | Tan lines / fresh skin | `activeSession.store.ts` `exposeFreshSkin()` + fresh-skin card/button in `app/session/active.tsx` |
| 33 | Mole tracker | `features/health/moles.store.ts` + `components/MoleCamera.tsx` + `app/health/moles.tsx` + `app/health/mole/[id].tsx` |
| 34 | After-sun alerts | `lib/notifications.ts` (`scheduleAfterSun`, 3h, **local** notif → no Apple Dev needed); fired in `stop()` |

Group 4 deps added: `expo-notifications` (+ plugin in app.json). Camera reused for 26/33.
Health screens live under `app/health/` (Stack), linked from the Profile hub. Medical features carry
disclaimers and are NOT diagnostic. Session engine now drives the health math — see `activeSession.store.ts`.

### Group 5 module → file map
| # | Module | Where |
|---|--------|-------|
| 35 | Base Tan builder | `features/tools/baseTan.ts` + `app/tools/base-tan.tsx` (flight-date offset chips) |
| 36 | Hydration tracker | `features/hydration/*` + `components/HydrationCard.tsx` (dashboard) |
| 37 | Family multi-profile | `features/family/*` + `app/family/index.tsx` + `CoTrackSheet.tsx`; second bar in active session (`child` in `activeSession.store`) |
| 38 | Clothing recs | `features/tools/clothing.ts` + `components/ClothingCard.tsx` |
| 39 | Wearables (mock) | `lib/wearables.ts` `transmitToWatch()` + `app/settings/connections.tsx` |
| 40 | Live Activities (mock) | `lib/wearables.ts` `start/update/endLiveActivity()` — called in `SessionTicker` |
| 41 | SPF barcode scanner | `features/tools/spfScan.ts` + `app/tools/spf-scanner.tsx` (CameraView barcode) |
| 42 | Paw safety | `features/tools/pawSafety.ts` + `components/PawSafetyCard.tsx` |
| 43 | Apple Health (mock) | `connections.store` `healthSync` → toast on `stop()` (`lib/toast.ts` + `ToastHost`) |
| 44 | Social / AI tan filter | `app/tools/tan-filter.tsx` (AR golden overlay) + shareable summary in `app/session/[id].tsx` (view-shot + expo-sharing) |

Group 5 deps added: `react-native-view-shot`, `expo-sharing`. New route groups: `app/tools/`, `app/family/`.
Mocks to replace with native later: `lib/wearables.ts` (ActivityKit/WatchConnectivity), Apple Health, IAP.

## Verify the whole app
`npx tsc --noEmit` → clean. `npx expo export --platform ios` → Hermes bundle (~7.5MB). Run on device:
`npx expo run:ios` (dev client). Everything works in guest mode with no backend keys.

## Runs / needs keys
- App boots fully with **no backend** (guest mode). Copy `.env.example` → `.env` to wire real services.
- **Mocked until keys/SDK added:** Module 7 uses a `MockPurchases` — swap in `react-native-purchases`
  (RevenueCat) against the `IPurchases` interface when keys exist.
- Verify without a device: `npx tsc --noEmit` and `npx expo export --platform ios` (Metro bundle).
- Run on device: `npx expo run:ios` / `run:android` (dev client), then `npx expo start --dev-client`.
