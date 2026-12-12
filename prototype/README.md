# Content Hub — Design System + Home prototype

Interactive React + Tailwind prototype built from **Content Hub App - UIUX Design Prompt.md**
(section 4 Design system, section 6.2 Home, Business mode).

## Kasari chalaune (how to run)

1. Install **Node.js 20.19 or newer** (LTS from https://nodejs.org). Check with `node -v`.
2. Open a terminal (PowerShell) in this folder:
   ```
   cd "D:\Content Hub App\prototype"
   npm install
   npm run dev
   ```
3. Browser ma `http://localhost:5173` khulchha (opens on its own).

Fonts (Plus Jakarta Sans, Inter, Mukta) load from Google Fonts, so first open needs internet.

## What is inside

Top bar has two pages:

**Design system** — colours (with live contrast ratios), mode accents, type scale in English + Nepali,
shape/spacing, icons (1.8px outline), buttons (incl. Simple mode 54px), status chips, inputs,
segmented control, cards, bottom nav for all 4 modes, sheet, toasts, empty / error / skeleton.

**Home · Business mode** — two phones side by side (390×844 or Android 360×800). Left = owner with a single business (Tara, no switcher, no business tags). Right = multiple businesses (All businesses + switcher). The controls on top change both phones:

| Control | What it shows |
|---|---|
| State: Default | Summary card, Approve / Replies / Done tabs, approve cards, replies summary, agent activity |
| State: Loading | Skeleton shimmer |
| State: Empty | "सबै काम सकियो ✓" with next post time |
| State: Offline | Dark offline bar; approvals are saved and sent later |
| State: Error | Error card with Try again (goes to loading → default) |
| State: Plan limit | Warning banner with Upgrade / Buy pack |
| Language | English / नेपाली for all UI text |

Try in the phone:
- Right phone: tap the business name (top-left) → **workspace switcher sheet** (spring slide-up, rows stagger in, one highlight glides to the business you tap and the check pops in before the sheet closes, drag the handle down to dismiss) (All businesses, Tara Beauty Salon,
  IPO Nepal, Daily Income & Expense Book, Hariyali Krishi Firm, Add another business).
  The summary card takes the selected business's colour; IPO Nepal swaps Calendar for **Market** in the nav.
- **Approve** on a card → card moves to Done + toast with **Undo**.
- **Open** → quick review sheet (preview, caption, checks, Request changes / Approve).
- Bottom nav **Create** (§6.3) → monthly counter ("12 of 30 posts"), Quick start (From photo · From a line · By voice) and More ways.
  Right phone shows a **Create for** business picker. Working flows: **From a line** (example chips, platforms → 3 versions → Send for approval),
  **By voice** (live Nepali transcript), **From photo** (AI-sees chips, product/price), **Offer builder** (live preview, 2 posts + last-day reminder),
  **From an idea** (Planner suggestion → fills From a line). New drafts land at the top of Home's Approve queue and the counter goes up.
  Template / Carousel / Story / Repurpose are the next step. States: Loading, Error, Offline (saved for later), Plan limit (30 of 30, buttons off).
- **Replies** tab → "safe replies ready — Send all", per-reply Send / Edit / Skip, a complaint card that needs you.

All numbers are sample data; company names are placeholders like [Company], [X]%.

## Files

```
src/index.css              design tokens (Tailwind v4 @theme)
src/components/ui.jsx      shared components (Button, Chip, Card, Segmented, BottomNav, Sheet, Toast, ...)
src/data.js                sample businesses, posts, replies, EN/NE strings
src/pages/DesignSystem.jsx design system page
src/pages/Home.jsx         Business Home screen + states
src/pages/Create.jsx       Create hub (§6.3) + flows
src/App.jsx                page switcher + state controls + phone frame
```

## Review / Editor (§6.4)

Third tab **Review / Editor**: two phones (Tara salon photo post with a person → consent tick; IPO Nepal carousel → finance safe claims).
States: Default · Loading · Regenerating (shimmer) · Check failed (red row + "Remove the claim") · Approved · Offline.

In the editor: platform preview (Facebook 1:1 · Instagram 4:5 · TikTok 9:16 · Story, preview resizes), 3 style variants,
quick fixes (छोटो बनाऊ, अझ रमाइलो, Formal, मूल्य थप, अंग्रेजीमा पनि — each makes a new version), caption edit with
character count per platform + hashtag chips + Preeti→Unicode note, design sheets (template, brand-kit colours only,
text size/position, photo brightness/crop; background removal blocked for photos with people), checks panel, consent row,
schedule (Nepal time, best-time suggestion), version history, sticky Request changes / Approve (disabled with the reason).

From Home: **Open** → quick sheet → **Edit in full editor**, or **Request changes** opens the editor with the note box.
Approving in the editor goes back to Home, moves the post to Done and shows the Undo toast.

Files: `src/pages/Editor.jsx`, `src/components/PostCanvas.jsx` (post render + drawn photos), `src/data-create.js` (editor copy per business).

## Video Studio (§6.5) — Create → From video

In Create, the **From video** card opens Video Studio (full screen, 6 steps):
1. **Upload** — from phone or record, upload progress (pauses offline and resumes), video minutes left on plan.
2. **What AI found** — highlights timeline (key point, funny moment, filler), editable Nepali transcript, output choice (3 Reels · 1 long video · quote posts · carousel).
3. **Edit clips** — 3 Reels as tabs, 9:16 preview that plays, trim start/end (warns outside 30–60s), hook for the first 3 seconds, auto-reframe and remove pauses/“umm”.
4. **Subtitles** — नेपाली / English / both, Bold pop · Clean · Karaoke, size, position, quick word fixes.
5. **Music & extras** — licensed music by mood, lower music when someone talks, brand intro/outro, paid partnership label.
6. **Thumbnail & review** — 3 frames + title (≤ 28 chars), platforms per Reel (TikTok, Reels, Shorts, Facebook), schedule, **Approve all**.

Approve all goes back to Home → Done with the 3 Reels scheduled. Rule shown on every step: AI never changes a face or a voice; licensed music only.

File: `src/pages/VideoStudio.jsx`.

## Calendar (§6.6) — bottom nav → Calendar

- Week strip with status dots (Posted · Approved · Waiting · Drafting) and festival/marker dots; **Week / Month** toggle.
- Day list: time, title, status chip, platforms. **Drag the grip (⋮⋮) onto another day** to reschedule (Undo in the toast). Posted posts can't move.
- Markers: festivals (Ghatasthapana, Fulpati; upcoming Dashain, Tihar, Chhath, New Year, Shrawan 1), salary day, haat-bazaar day (Hariyali), IPO open / close / result (IPO Nepal).
- Best time to post hint, content mix bar (offers / tips / notices / engagement) with a suggestion, empty slot card
  ("Result day? The post is added on its own." for IPO, "+ Add post" for others).
- A Waiting post opens the Review / Editor; approving there marks it Approved in the calendar.
- States follow the State control: Loading, empty week ("Let Planner fill this week"), Offline (no rescheduling), Error.

File: `src/pages/Calendar.jsx` (sample week, placeholders only).

## Market (IPO Nepal) and Ideas (§6.7)

- **Market** — pick IPO Nepal, then bottom nav → Market (or Calendar → Market). Tabs Upcoming · Open · Results;
  company cards with IPO / FPO / RES badge, dates and units grid, post status chip, **Review post** (opens the Editor)
  or **Make post now** (adds a draft to Approve). Source-check note with "check again".
- **Ideas** — other businesses: Calendar → Ideas. Tabs Seasonal · Products (App features for the expense app) · Tips;
  idea cards with a reason line and format chip, **Make this post** / **Not now** (Undo), and
  **+ Add your own idea** with a simulated voice input.
- Offline: read-only with a saved-data note. Loading, Error and Plan limit follow the State control.

File: `src/pages/Market.jsx` (exports `Market` and `Ideas`; names and dates are placeholders).

## Replies (§6.8) — Home → Replies tab

- Tabs All · Comments · Messages · Bookings/Orders (label follows the business), with counts.
- "n safe replies ready — Send all" banner (Undo in the toast).
- Reply card: platform, name, comment/message, time, tag, original message, AI draft, **Send / Edit / Skip**.
- Booking reply shows free slots from the calendar; picking another slot rewrites the draft.
  Order reply has a quantity stepper; the draft confirms quantity and total.
- Needs-you cards (complaint, health question, refund, investment advice): no draft, the reason,
  a suggested safe line ("Use this line") and **Write my own answer**.
- Offline: Send becomes Queue and replies go out when back online.

File: `src/pages/Replies.jsx`; sample messages in `REPLIES` (`src/data.js`).

## Insights (§6.9) — bottom nav → Insights

- Period switch 7 / 30 / 90 days and a "Sample data" tag.
- KPI tiles: Followers, Reach, Engagement, Posts, each with a delta (arrow + sign, not colour alone).
- Reach bar chart (tap or hover a bar for the number), by-platform bars, top posts with the reason they worked,
  best time card with follower activity by hour, weekly report with **Share as image** (preview sheet).
- IPO Nepal adds a Reels table (views, average watch time, followers gained per clip).
- States: Loading, Offline (saved numbers), Error, empty ("Numbers come after your first posts").

File: `src/pages/Insights.jsx` (sample numbers only).

## Hub (§6.10) — bottom nav → Hub

- Businesses list: avatar, type, handles, agents, status chip (All good / Re-login needed / Setting up), **Add a new business**.
- Per business: social accounts (connected / connect / log in again), posting mode (Share yourself vs Auto-post),
  brand kit, content rules (toggles), agents (on/off, last/next run, **Run now**, today's log), team & roles,
  plan & usage, post language, notifications.
- **Add a new business**: 3 steps with a progress bar: basics (logo, name, type) → content rules (suggested by type) → social accounts.
- **One business vs Agency** (how setup differs):
  - Left phone, one-business plan: no switcher, Hub opens that business's settings only. A second business means a plan change:
    Hub → Plan & usage → "Have more than one business?" → See plans.
  - Right phone, Agency plan (up to 5, sample): add and remove businesses in the **switcher** (tap the name at the top → **Manage**).
    Remove asks first (what stops, what is kept 30 days) and has Undo. **Add another business** opens the 3-step flow full screen;
    when the plan is full it shows Upgrade. Hub's list has "Add or remove businesses", which opens the same switcher.
    The Hub list (and that button) shows only under **All businesses**; with one business picked in the switcher, Hub is just that business's settings.

File: `src/pages/Hub.jsx` (sample settings only).
