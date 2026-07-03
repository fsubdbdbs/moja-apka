# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Deployment strategy (IMPORTANT — set by Franek)

- **No Apple Developer Program.** Franek will NOT pay the $99/yr Apple Developer account.
- **Sideloading via 3rd-party signing service** (Signulous / MapleSign, ~$20/yr). The service
  re-signs the app with their certificate and installs it on his iPhone.
- **Our job:** produce an **unsigned/ad-hoc `.ipa`** with **EAS Build** that he uploads to the
  signing service. Target an EAS build profile that does NOT require Apple credentials
  (e.g. `--local` or a profile with `"ios": { "credentialsSource": "local" }` / simulator-style
  archive that yields an installable `.ipa`).
- **Deferred task:** When ALL 5 groups are done, write a dead-simple, explain-like-I'm-5 guide on
  generating that `.ipa` via EAS Build without an Apple Dev account, ready to upload to the signer.
  **Do not write this guide until the whole app is finished.**

Implication for building now: keep everything installable on a **dev client / EAS build** and avoid
anything that hard-requires a paid Apple account (e.g. push via APNs, certain entitlements).

# PROJECT STATUS — ALL 5 GROUPS DONE ✅ (44/44 modules)

- ✅ Group 1 — Foundation & User Management (1–10)
- ✅ Group 2 — Core Beach Experience (11–18)
- ✅ Group 3 — Sun Science & Environment (19–25)
- ✅ Group 4 — Health, Skin & Protection (26–34)
- ✅ Group 5 — Integrations & Extras (35–44)

Every group ships with `npx tsc --noEmit` clean + a successful `npx expo export --platform ios`
(Hermes bundle ~7.5MB). Full module→file map in `CLAUDE.md`. All backend/UV/family/health data is
either real-local (MMKV) or mock, so the whole app is explorable in guest mode with no keys.

**Next real-world step:** build the unsigned `.ipa` via EAS for sideloading (the deferred ELI5 guide
has now been delivered to the user). Group 5 mocks to replace with native later: Live Activities /
Watch (`lib/wearables.ts`), Apple Health (`connections.store` + toast), IAP (`lib/purchases`).
