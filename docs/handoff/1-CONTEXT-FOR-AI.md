# Content Hub: project context for an AI assistant (ChatGPT, Claude, or other)

Upload this file to the assistant first. It describes the whole project as of **2026-12-15** (last commit `ed2c050`).
The owner (Rks) is not a developer and builds only with AI. Reply to Rks in simple Nepali (or
romanized Nepali), one step at a time, with exact commands to copy and paste.

## 1. What the product is

Content Hub is an Android app for small Nepali businesses (shops, restaurants, salons, farms,
schools). The owner takes a photo or writes one line, the app turns it into a ready post (offer
card, template image, caption), and posts it now or on a schedule to their **Facebook Page** and
**Instagram** account. Nepali first, English second. "Nothing goes out without your approval."

- MVP scope: **Android only**, **Facebook + Instagram only**, free tiers wherever possible.
- 20-week plan in Nepali: `docs/mvp-plan.md` (started 2026-12-14). Design reference:
  `prototype/` (Vite + React web prototype of every screen) and
  `Content Hub App - UIUX Design Prompt.md`. The real app must follow the prototype's look.

## 2. Repository

- GitHub: https://github.com/laxmanrks72/Content-Hub (Rks commits straight to `main`; no `gh` CLI).
- On Rks's Windows PC: `E:\LAXMAN\BUSINESS IDEAS\Content-Hub`

```
app/          real app: Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router (src/app)
  src/app/        screens (routes)
    (auth)/         welcome, sign-in (phone), verify (OTP)
    onboarding/     details, brand, rhythm, ready
    (tabs)/         home, create, calendar (पात्रो), insights, hub
    offer.tsx       offer builder        template.tsx  template gallery + editor
    demo screens:   demos (list of 5 user types), simple, local-shop, creator, enterprise,
                    politician, market, ideas, studio/[kind], review/[id], notifications, plans,
                    add-business
    meta-connected.tsx  return link after Facebook login
  src/lib/        auth, lang (ne/en), supabase client, publish, social, offer, templates,
                  festivals, push (notifications), phone (Nepali digits),
                  demo.tsx (DemoProvider + DEMO / SHOW_SWITCHER flags), demo-data.ts, market-data.ts, hub-data.ts
  src/components/ ui kit, kit.tsx (demo UI kit: Page, BottomNav, Card, Chip, Btn, Segmented...),
                  create-tiles, post-canvas (template renderer), platform-preview (FB/IG look),
                  studios, simple-mode, local-shop, creator, enterprise, politician, speech-clips,
                  *-extras.tsx (extra features per mode), mode-extras (weekly report, festival countdown, mode Hub)
  scripts/update.ps1  one-command over-the-air update (see section 6)
supabase/
  migrations/   SQL files, run by hand in the Supabase SQL Editor, in name order
  functions/    Edge Functions (Deno): send-sms, meta-start, meta-callback, meta-publish,
                publish-due, ai-caption, _shared (meta.ts, publish.ts, push.ts)
  README.md     Supabase setup steps (Nepali)
prototype/    design reference only, not shipped
docs/         mvp-plan.md, handoff/ (these files)
```

## 3. Services and accounts (no secrets here)

| Service | What | Identifier |
|---|---|---|
| Supabase | database, phone OTP login, storage, Edge Functions, pg_cron | project ref `zirvojnukcpytxuvgvby`, region Mumbai |
| Expo / EAS | builds (APK), over-the-air updates | account `rkslaxman72`, project `@rkslaxman72/content-hub`, id `85ef7e9a-e051-4628-9c07-d3a0be51be11` |
| Meta | Facebook Login, Pages + Instagram Graph API | app "Content Hub", App ID `1694945009043869`, **development mode** |
| Firebase | only to deliver Android push notifications (FCM) | project `content-hub-876f0`, package `com.contenthub.app` |
| Sparrow SMS | real OTP SMS (not set up yet; test numbers used) | |
| Anthropic | AI captions with Claude Haiku (code ready, **parked**: no API key yet) | |
| eSewa / Khalti | payments (not started) | |

Test login (Supabase test number, no SMS): phone `9800000001`, code `123456`.

### Secrets: where they live (never in chat, never in GitHub, never in the app)

Supabase → Edge Functions → Secrets: `META_APP_ID`, `META_APP_SECRET`, `TOKEN_ENCRYPTION_KEY`
(set), `SEND_SMS_HOOK_SECRET`, `SPARROW_TOKEN`, `SPARROW_FROM` (not yet), `ANTHROPIC_API_KEY`
(not yet), optional `CAPTION_MODEL`, `META_GRAPH_VERSION`. The Supabase service_role / secret key is
only used inside Edge Functions. The Firebase service-account JSON was uploaded straight to
expo.dev (Credentials → Android → FCM V1) and is not in the repo.

Safe to be public (already in `app/eas.json` and `app/.env`): the Supabase URL and the
**publishable** key; `app/google-services.json`.

## 4. Database (Postgres, RLS on every table)

Migrations, all already run on the hosted project:

1. `init`: `profiles`, `businesses` (name, type, district, brand colours, rhythm...)
2. `grants`: table grants to `authenticated` (new tables need explicit GRANTs, RLS alone gives
   "permission denied")
3. `business_about`: `businesses.about`
4. `social_accounts`: connected FB Pages / IG accounts, page token **encrypted** (AES-GCM, key
   `TOKEN_ENCRYPTION_KEY`)
5. `service_role_grants`
6. `posts_and_media`: `posts` table + public `post-media` storage bucket (Instagram needs a public
   image URL)
7. `scheduling`: `posts.scheduled_for`, statuses `scheduled | publishing | published | failed`,
   pg_cron job `publish-due` every 5 minutes (pg_net HTTP call)
8. `push_and_retry`: `push_tokens` (Expo push token per phone), `posts.attempts`

**Rule:** every database change = a new file `supabase/migrations/<timestamp>_<name>.sql`; Rks pastes
it in the SQL Editor and clicks Run. Never edit a migration that has already been run.

## 5. Edge Functions (all deployed)

| Function | JWT | What it does |
|---|---|---|
| `send-sms` | off | Supabase Send-SMS hook → Sparrow SMS (waiting for Sparrow token) |
| `meta-start` | on | starts Facebook Login (signed state) |
| `meta-callback` | off | Facebook returns here; saves Pages + linked IG accounts with encrypted tokens; redirects to `contenthub://meta-connected` |
| `meta-publish` | on | post now, or save a scheduled post |
| `publish-due` | off | called by pg_cron every 5 min; claims due posts atomically, posts them, retries a failure 2 more times 10 min apart, sends an Expo push on success and on final failure |
| `ai-caption` | on | 3 caption options from a line/photo with `claude-haiku-5-5` (needs `ANTHROPIC_API_KEY`; button shows "coming soon" in the app while `AI_CAPTIONS_READY=false` in `create.tsx`) |

Deploy (Rks logged in the Supabase CLI once with `npx supabase login`), from the repo root:

```
npx supabase functions deploy <name> --remote=zirvojnukcpytxuvgvby --use-api --yes
```

Deploying changes the live server: do it only when Rks agrees.

## 6. Building and updating the app

- The installed APK is version **1.2.0** (runtime version = app version), channel `preview`.
- **JavaScript-only change** (screens, text, logic): over-the-air update, no reinstall.
  From `app\`: `.\scripts\update.ps1 "what changed"` (loads `.env`, type-checks, publishes, checks
  the bundle has the real Supabase URL). Then on the phone: open the app, close it, open again.
- **Native change** (new `expo-*` or native package, `app.json` plugins/permissions): bump
  `"version"` in `app/app.json` (e.g. 1.2.0 → 1.3.0), then
  `npx eas-cli build --platform android --profile preview` (~20 min), download the APK link and
  install it. Without the version bump an OTA update can crash old APKs.
- Before every commit: `npx tsc --noEmit` and `npx expo lint` in `app\` must be clean.
- Install by USB (optional): `adb install -r app.apk` (adb is in
  `%LOCALAPPDATA%\Android\Sdk\platform-tools`, phone in "File transfer" mode with USB debugging).
- Expo Go does **not** work on Rks's phone; always use the APK.

## 7. Code conventions that matter

- Expo Router typed routes; a new screen file needs `npx expo start` once to regenerate types, and
  signed-in screens are listed inside the `Stack.Protected guard={signedIn && !!business}` block in
  `src/app/_layout.tsx`.
- React Compiler and strict lint: no components defined inside another component's render; React
  19 `ref` is a normal prop (no `forwardRef`).
- Text in both languages through `useLang()` → `tx('English', 'नेपाली')`; numbers via `neNum()`.
- Styling from `src/constants/theme.ts` (`Colors`, `Space`, `Radius`, `Type`); brand blue `#2F4FD8`.
- The app only ever uses the publishable key; anything privileged goes in an Edge Function.

## 8. Demo mode (added 2026-12-15)

Rks asked to see every planned feature working, so the app now shows **all prototype features with
sample data**. Real features stay real: login, onboarding, Facebook/Instagram connect, Create +
post now/schedule, Calendar posts, push. Everything sample is marked with a "Sample data / नमुना डाटा" chip.

- Sample data lives in `src/lib/demo-data.ts`, `market-data.ts`, `hub-data.ts` and inside each
  demo component. `DemoProvider` in `src/lib/demo.tsx` holds demo state (drafts, replies, plans,
  offline/limit switches). `export const DEMO = true`: set to `false` to hide sample data once real
  data exists. `SHOW_SWITCHER = false`: Home business switcher hidden (Rks did not want it).
- AI captions: while `AI_CAPTIONS_READY=false` Create shows sample captions with a note.
- Home → "See demos for 5 kinds of users" (route `/demos`), also Hub → Try other views:
  1. **Farmer (Simple mode)** `/simple`: big text, 3 tabs, voice post, market price post, voice order list.
  2. **Small business** `/local-shop`: salon / pharmacy / dairy; navbar Home, Enquiries, Photo→Post,
     Calendar, Hub; Viber broadcast, Google review replies, booking/refill/delivery reminders.
  3. **Content creator** `/creator`: navbar Home, Reel, Deals, Fans, Hub; reel maker, thumbnail A/B
     test, brand deals, earnings, collab finder.
  4. **Big business** `/enterprise`: Bank or Hotel chain; navbar Overview, Approvals, Notices,
     Insights, Admin; approval chain with audit trail, urgent notice fast-track, crisis mode,
     branch photo approval, hotel free rooms linked to offers.
  5. **Political figure** `/politician`: navbar Comments, Speech, Complaints, Events, Hub; comment
     guard (auto-hide hate, delete, block, report threats, never hide genuine criticism, blocked
     words, 3-strike block), fake page alert, speech video → AI clips with subtitles, ward complaint
     tracker with before/after report post, events with "meet us here" posts.
  Every mode's Hub: weekly report to Viber/WhatsApp, festival countdown.
- None of the demo features above has a backend yet. Turning one into a real feature = new
  table/migration + Edge Function + replace the sample data with a query.

## 9. Status by plan week

| Week | Item | Status |
|---|---|---|
| 1–3 | Phone OTP login, onboarding (details, brand, rhythm) | done |
| 4–5 | Connect Facebook Pages + Instagram | done (5 accounts linked on Rks's phone) |
| 6–7 | Create + post now; AI captions | posting done; **AI captions parked** (no Anthropic key) |
| 8 | Offer builder | done; **voice input not started** |
| 9 | Image templates (1:1, 4:5, sector packs), FB/IG preview | done |
| 10–11 | Schedule, retry, posted/failed notifications | done; **not done**: approval record (who/when), claim safety check, quick fix |
| 12 | Calendar week/month, festivals, best-time tip | done (festival list in `src/lib/festivals.ts`, Dec 2026–Apr 2027, check the Nepal Gazette) |
| 13 | Simple mode (farmers): big buttons, Nepali first, share to Viber/WhatsApp | UI done with sample data (`/simple`); not yet saved per user or as a real setting |
| 14–15 | Free/Basic plans, post limits, eSewa + Khalti | not started |
| 16 | Hub: brand kit, content rules, privacy policy, delete my data | UI done with sample data (agents, rules, team, plan, notifications); privacy policy + delete my data not done |
| 17 | Security review, tests, Meta App Review submission | not started |
| 18–19 | Play Store internal testing | not started (Google Play account $25 needed) |
| 20 | Pilot with 20–50 businesses | not started |

Open checks: a scheduled "Test Post" for 18:00 Dubai time on 2026-12-14 should have posted and sent
a "posted" notification. Rks's business "बसन्त कृषि फर्म" is saved with type `shop`.

## 10. Known gotchas

- `eas update` does not read `eas.json` build env; without loading `app/.env` the update ships a
  placeholder Supabase URL and the app breaks. `scripts/update.ps1` handles this.
- New tables need `grant ... to authenticated` (and `service_role` where functions use them).
- Instagram can only post with a photo, from a public URL.
- Meta app is in development mode: only accounts with a role on the Meta app can connect until
  App Review (week 17).
- The phone's clock is Dubai time (GMT+4); the server stores UTC.

## 11. How to work with Rks

- One small step at a time; say exactly which folder and which window (PowerShell, browser,
  Supabase SQL Editor).
- Give complete file contents or exact find/replace edits, never "add something like this".
- After each change: type-check, lint, commit, push, and update the phone (OTA or APK).
- Never ask Rks to paste a secret key in the chat. Keys go in Supabase Secrets or expo.dev.
- Anything that changes the live server (deploy, SQL) needs Rks's clear "yes" first.
