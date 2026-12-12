# Content Hub App — Full UI/UX Design Prompt

Use this prompt to design the complete mobile app (all features, all screens, all states). Paste it into a design project or a design tool session.

---

## 1. Product in one line

**Content Hub** is a mobile-first app that runs social media for Nepali businesses and creators. AI agents plan, write, design and edit posts in Nepali; the owner reviews and approves from the phone in one tap.

*"AI ले नेपालीमा पोस्ट तयार गर्छ, मालिकले फोनबाट approve गर्छ।"*

## 2. Users and modes

Design one app with four modes. The mode is set by the business type and plan; the core layout stays the same.

| Mode | Who | Plan | Design needs |
|---|---|---|---|
| **Simple (Krishi)** | Farmers, small rural shops, first-time smartphone users | Free | Full Nepali UI, 17–22px text, 52–58px buttons, 3 tabs only, voice input, photo + price → post, share to Facebook/Viber/WhatsApp |
| **Business (Local)** | Beauty salon, pharmacy, dairy, restaurant, school, shop | Basic | Offers, bookings and enquiries, festival campaigns, auto-post |
| **Creator** | Influencers, YouTubers, TikTokers | Creator | Upload raw video → AI edits Reels/Shorts, Nepali subtitles, thumbnails, multi-platform posting |
| **Enterprise** | Banks, hotels, government offices, large companies | Enterprise | Many branch pages, multi-step approval, audit trail, locked bilingual templates, urgent notices, roles, SSO |
| *Agency (overlay)* | Freelancers/agencies managing clients | Agency | Many businesses, client approval, white-label reports |

Example workspaces to use in mockups: **IPO Nepal** (share-market events), **Daily Income & Expense Book** (finance app, ideas-based), **Tara Beauty Salon**, **Hariyali Krishi Firm**, **Sample Bank Ltd.**, a creator **@ramesh.vlogs**.

Use the word **"business"** for a workspace everywhere ("All businesses", "Add a new business").

## 3. Design principles

1. **Approve in one tap, edit in two.** The main job is reviewing; make it fast.
2. **Nepali first.** Every screen works in Nepali (Devanagari) and English; Nepali text never truncates awkwardly.
3. **Show, don't ask.** AI prepares; the user reacts (approve, change, skip). Avoid long forms.
4. **Trust is visible.** Show checks (facts, safe claims, consent), who approved, and that nothing posts without approval.
5. **Phone and low data.** Android first, small images, works on slow networks, clear offline/error states.
6. **One look, many brands.** The shell is neutral; each business's own colours appear in its posts and its avatar.

## 4. Design system

- Frame: 390 × 844 (iPhone 14-ish), plus one 360 × 800 Android check for the Simple mode.
- Colours: background `#F4F6F9`, surface `#FFFFFF`, ink `#0E1726`, secondary `#5A6478`, line `#E6E9EF`, primary `#2F4FD8`, success `#0E7A55`, warning text `#8A5300`, danger `#C8323A`.
- Status chips: Waiting `#FFF4E0`/`#8A5300` · Approved `#E5F4EE`/`#0E7A55` · Posted `#EAEEFF`/`#2F4FD8` · Drafting `#EAEEFF`/`#2F4FD8` · Needs you `#FFF4E0`/`#8A5300` · Neutral `#EEF0F4`/`#5A6478` · Brand tag `#FDECEC`/`#A8262D`.
- Mode accents: Simple green `#2F6B3A`; Business uses each business's colour (e.g. Tara plum `#7B2D5B` + gold `#E8B04B`); Creator coral `#E2553A`; Enterprise navy `#1B2B4B`. IPO Nepal: navy `#0E1726` + gold `#F2C14E`. Expense Book: teal `#0F766E`.
- Type: headings Plus Jakarta Sans 700–800; UI Inter 400–600; Nepali Mukta 500–700. Scale 26 / 19 / 15 / 13 / 11.5. Simple mode +4px on every step.
- Shape: cards 16px radius, 1px line border, very soft shadow; buttons 12–14px radius; chips full pill.
- Touch targets ≥ 44px (≥ 52px in Simple mode). Contrast ≥ 4.5:1.
- Icons: 1.8px stroke outline set. No emoji as icons. No gradient washes or left-border cards.
- Bottom navigation (Business mode): Home · Create · Calendar · Insights · Hub. Simple mode: गृह · पोस्ट बनाउने · पात्रो. Creator: Home · Studio · Calendar · Insights · Hub. Enterprise: Overview · Approvals · Notices · Insights · Admin. IPO Nepal adds **Market** in place of Create's second slot only when that business is selected.

## 5. Information architecture

```
Onboarding
  Welcome → Sign in (phone OTP / Google) → Business type → Business details
  → Connect social accounts → Brand kit (auto from page, editable) → Posting rhythm → Done
Home (per business or All businesses)
  Summary · Approve queue · Replies · Done · Agent activity
Create
  From photo · From a line of text · By voice · From an idea · From a template
  · Offer builder · Carousel · Story · Repurpose old post · From link/document
  · Video Studio (Creator)
Review / Editor
  Platform preview · Variants · Quick fixes · Text edit · Template swap
  · Photo tools · Checks · Consent · Schedule · Version history · Approve
Calendar
  Week / Month · Content mix · Best time · Festival and season markers
Market (IPO Nepal) / Ideas (others)
Replies
  Comments · Messages · Bookings/Orders · Needs you · Send all safe
Insights
  KPIs · Reach chart · By platform · Top posts · Best time · Weekly report
Hub
  Businesses · Social accounts · Brand kit · Content rules · Agents · Team & roles
  · Plan & usage · Notifications settings · Language
Notifications
Plans & payment (eSewa · Khalti · ConnectIPS)
Admin (internal): Template library
```

## 6. Screens to design (with states)

For every screen design: default, loading (skeleton), empty, error/offline, and one success toast where relevant.

### 6.1 Onboarding (8 screens)
1. **Welcome** — value line in Nepali + English, language toggle (नेपाली / English), Get started.
2. **Sign in** — phone number with +977 / +971 etc., OTP entry (6 boxes), Google option.
3. **Business type** — tiles with icons: Shop, Restaurant, Beauty salon, Pharmacy, Dairy, Farm/Krishi, School/Coaching, Hotel, Bank/Co-op, Creator, App/Startup, Other. Choosing sets the mode.
4. **Business details** — name, logo upload (picture slot), location (district), phone, short description.
5. **Connect social accounts** — Facebook Page, Instagram (business), TikTok, YouTube; each opens the platform's own login; "Skip, I'll share myself" option. Trust note: "We never see your password."
6. **Brand kit** — "We learned this from your page": logo, 3 colours, tone ("friendly", "formal"), sample post preview; edit buttons.
7. **Posting rhythm** — posts per week (3 / 5 / 7), best days, approval style (approve each post / approve weekly batch).
8. **Ready** — first 3 posts being prepared with progress; go to Home.

### 6.2 Home
- Top: business avatar + workspace switcher ("All businesses" / one business), search, notifications bell with dot.
- Summary card (business colour or navy): items needing you, scheduled, posted today, last/next agent run, agents on.
- Segmented tabs: **Approve n · Replies n · Done n**.
- Approve cards: thumbnail, business tag (in All businesses), due time chip, platforms, format (Carousel · 4 slides), inline **Approve** and **Open**.
- Replies summary card; Agent activity list.
- **Workspace switcher sheet**: All businesses (count), each business with badge count, Add another business.
- States: nothing to approve ("सबै काम सकियो ✓" with next post time), plan limit reached banner.

### 6.3 Create (hub of content creation)
Grid of entry points, most-used first:
- **फोटोबाट पोस्ट / From photo** — upload or camera; AI notes what it sees (chips); fields only where needed (product, price); channel picker; generates 3 variants.
- **एक लाइनबाट / From a line** — single input "दशैँ अफर २०% छुट" → full post.
- **बोलेर / By voice** — big mic, live Nepali transcript, confirm → post.
- **Idea बाट / From an idea** — Planner suggestions list.
- **Template बाट** — template gallery filtered by occasion and size.
- **Offer builder** — occasion chips (Dashain, Tihar, Wedding season, New service, Sale), discount, valid until, live preview, "create 2 posts + last-day reminder".
- **Carousel** — slide count, topic ("IPO कसरी भर्ने"), slide-by-slide preview strip.
- **Story** — 9:16 quick formats (countdown, today's special, poll text).
- **Repurpose** — pick a past top post → new version.
- **From link / document** — paste URL or upload PDF/rate sheet (Enterprise).
- Credit/limit indicator at top ("this month: 12 of 30 posts").

### 6.4 Review / Editor
- Header: business + post type, status chip, version chip.
- **Platform preview switch**: Facebook 1:1 · Instagram 4:5 · TikTok 9:16 · Story; preview resizes.
- **Variants**: 3 style options (e.g. Festive look / Book now / Thank you) as a segmented control.
- **Quick fixes** chips: छोटो बनाऊ, अझ रमाइलो, Formal, मूल्य थप, अंग्रेजीमा पनि.
- Caption card with Edit (inline text editor, character count per platform, hashtags chips, Preeti→Unicode auto).
- Design actions: swap template, change colours (from brand kit only), move/resize text, photo crop/brightness (product photos may remove background; never alter people).
- **Checks panel**: Facts (2 sources), Safe claims (no investment/medical advice), Design (text fits, contrast, logo), AI label (if AI image).
- **Consent row** when people are detected: tick required before Approve.
- Schedule row: date/time (Nepal time), "best time" suggestion.
- Version history: v1 / v2 diff summary ("title made bigger, as you asked").
- Sticky footer: **Request changes** (opens note box) · **Approve** (disabled with reason when a check fails or consent missing).
- States: regenerating variant (shimmer), check failed (red row with fix button), approved toast.

### 6.5 Video Studio (Creator mode)
1. **Upload** — pick raw video(s), duration and size, upload progress, minutes remaining on plan.
2. **AI understanding** — transcript preview (editable), detected highlights timeline with markers (funny moment, key point), language note for Nepali/English mix.
3. **Choose output** — "3 Reels 30–60s", "1 cleaned long video", "Quote posts", "Carousel from video".
4. **Clip editor** — vertical 9:16 preview, timeline with clips, trim handles, hook selector (first 3s), auto-reframe toggle (keep face centred), remove pauses/fillers toggle.
5. **Subtitles** — Nepali/English, style presets (bold pop, clean, karaoke), size, position, quick text correction list.
6. **Music & extras** — royalty-free music library with mood filters, volume duck; intro/outro from brand kit; "Paid partnership" toggle for sponsored posts.
7. **Thumbnail & caption** — 3 thumbnail options from frames + title text; captions per platform.
8. **Review & post** — all clips as cards, platforms per clip (TikTok, Reels, Shorts, Facebook), schedule each, Approve all.
- Rules on screen: AI never changes face or voice; licensed music only.

### 6.6 Calendar
- Week strip with dots by status; Month view toggle.
- Day list: time, platforms, title, status chip; drag to reschedule.
- Markers: festivals (Dashain, Tihar, Chhath, Nepali New Year, Shrawan 1), salary day, haat-bazaar day (Simple mode), IPO dates (IPO Nepal).
- Content mix bar (offers / tips / notices / engagement) with suggestion ("add a tips post").
- Best time to post hint.
- Empty slot card: "Result day? The post is added on its own." / "+ Add post".

### 6.7 Market (IPO Nepal) and Ideas (other businesses)
- **Market**: tabs Upcoming · Open · Results; company cards with type badge (IPO/FPO/RES), dates/units grid, post status chip, "Review post" / "Make post now"; source-check note.
- **Ideas**: tabs Seasonal · Product/App features · Tips; idea cards with reason line, format chip, "Make this post" / "Not now"; "+ Add your own idea (voice too)".

### 6.8 Replies
- Tabs: All · Comments · Messages · Bookings/Orders.
- "n safe replies — Send all" banner.
- Reply card: platform, name, time, tag (Question / Booking / Order / Complaint / Needs you), original message, AI draft, Send / Edit / Skip.
- Booking reply uses real free slots; Order reply confirms quantity.
- Needs-you card: no draft, reason (complaint, medical dose, refund), suggested safe line, "Write my own answer".

### 6.9 Insights
- Period switch 7 / 30 / 90 days; "Sample data" tag in mockups.
- KPI tiles: Followers, Reach, Engagement, Posts (with deltas).
- Reach bar chart; By-platform bars; Top posts list; Best time card; Weekly report summary (shareable image).
- Creator extra: views per Reel, watch time, followers gained per clip.
- Enterprise extra: by branch, sentiment bar, complaints routed.

### 6.10 Hub
- Businesses list (avatar, type, handles, agents, status chip), Add a new business.
- Per business: Social accounts (connected / connect / needs re-login), Posting mode (Share yourself vs Auto-post), Brand kit, Content rules (toggle list, e.g. "No investment advice", "Prices always in रुपैयाँ"), Agents (Planner, Writer, Designer, Editor: on/off, last/next run, Run now, today's log), Team & roles (Owner, Approver, Editor, Client), Plan & usage (posts, video minutes, credits), Language, Notifications.
- **Add a new business** — 3 steps with progress bar: basics (logo, name, type) → content rules → social accounts.

### 6.11 Notifications
- Tabs: All · Needs action · System. Grouped Today / Yesterday. Row: icon, title, detail, time · agent, unread dot, deep link. "Mark all read".

### 6.12 Plans and payment
- Billing switch: Yearly (2 months free) / Monthly.
- Plan cards: Free (रु. 0) · Basic (रु. 499) · Creator (रु. 1,999) · Agency (रु. 2,999) · Enterprise (Contact us). Feature chips, "Current" and "Most chosen" tags. Prices labelled as sample.
- Credit packs (extra posts, video minutes).
- Payment method: eSewa · Khalti · ConnectIPS; CTA "Pay रु. X with eSewa"; success and failed states; receipt screen.
- Limit-reached sheet: what is paused, upgrade or buy pack.

### 6.13 Simple mode (Krishi) set
- Home: greeting, big "फोटो खिचेर पोस्ट बनाउनुहोस्" button, today's post with big "ठिक छ, पठाउनुहोस्" / "बदल्नुहोस्", questions card, weekly reach line, mic button.
- Create from photo: big photo slot, two fields (के बेच्दै हुनुहुन्छ?, मूल्य), channel toggles (Facebook, Viber, WhatsApp), AI caption preview, "पोस्ट तयार गर्नुहोस्".
- पात्रो: season tip banner, day cards (हाटबजार, ताजा तरकारी, खेती टिप्स), add by voice.

### 6.14 Business mode (Local shop) set
- Home with business-type examples (Salon / Pharmacy / Dairy) showing different KPIs and posts.
- Enquiries with booking/order/medical-safety examples.
- Offer builder; Photo → post (Tara Beauty Salon example with consent tick) and the finished 4:5 post.

### 6.15 Enterprise set
- Overview: branches, in compliance, off-brand blocked; branch table (posts, waiting, status); sentiment.
- Approval chain: locked bilingual template preview, 4 stages (Draft → Marketing → Compliance → Head) with who/when, audit trail, Send back / Approve as {role}.
- Urgent notice: type chips (System maintenance, Public holiday, Fraud alert, Weather closure), bilingual draft, all pages + pin, 2 approvers fast-track.
- Roles & SSO settings, data export.

### 6.16 Admin: Template library (internal)
- Template grid with filters (category, industry, size, festival), status (draft/live/retired), usage and approval-rate stats.
- Template detail: preview in 3 sizes with sample brands, slot list (photo, badge, headline ≤ 28 chars, sub, logo), font, colour source = brand.
- Seasonal scheduling (open Dashain templates 3 weeks before).

## 7. Key flows to prototype

1. First-time onboarding → first post approved.
2. Photo → 3 variants → quick fix → consent → approve → share (Free) / scheduled (Basic).
3. IPO opens (event) → notification → review → approve → posted → result day satire post.
4. Reply queue → send all safe → handle one complaint manually.
5. Creator: upload 20-min video → 3 Reels → subtitles fix → approve all → scheduled across platforms.
6. Enterprise: rate post → Marketing approves → Compliance sends back → v2 → approved → audit trail.
7. Plan limit reached → upgrade with eSewa → success.
8. Switch between businesses from Home.

## 8. Copy and language

- Default UI language follows the user's choice; Simple mode defaults to Nepali.
- Sample Nepali copy: "आज हेर्नुपर्ने", "ठिक छ, पठाउनुहोस्", "बदल्नुहोस्", "सबै काम सकियो", "पोस्ट तयार गर्नुहोस्", "तपाईंको पासवर्ड हामीसँग हुँदैन".
- Never invent real company names, rates or statistics; use placeholders like [Company], [Date], [X]% and label sample numbers.

## 9. Trust, safety and legal UI

- Approval required before anything posts; show "Nothing goes out without your approval" in onboarding and Social accounts.
- Consent tick when people are in a photo; AI never edits people.
- AI-generated image label shown on the post.
- Safe-claim blocks for finance and health with a clear reason.
- Licensed music only in Video Studio.
- Privacy link in Hub; no third-party vendor names in the UI.

## 10. Accessibility

Real buttons and inputs with labels, `aria-label` on icon buttons, focus states, 4.5:1 contrast, no meaning by colour alone (chips carry text), large-text check for Simple mode, reduced motion respected.

## 11. Deliverables

1. Design system page (colours, type, spacing, components: buttons, chips, cards, inputs, segmented control, bottom nav, sheets, toasts, empty states).
2. All screens in sections 6.1–6.16 with their states, organised by page: Onboarding · Core · Create & Editor · Video Studio · Calendar & Market/Ideas · Replies · Insights · Hub & Plans · Simple mode · Business mode · Enterprise · Admin.
3. Clickable prototype for the flows in section 7.
4. A short note per page: who it is for and why the design choices were made.
