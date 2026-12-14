# Content Hub — MVP योजना (हप्ता-हप्ता)

> स्रोत: Content Hub App पुस्तक (अध्याय ८, ९, १०, १४) र `prototype/` को UI।
> सबै code Rks ले AI (Claude Code) बाट गराउने। खर्च: सकेसम्म निःशुल्क tier।
> सुरु मिति: २०२६ डिसेम्बर १४ (हप्ता १)। जम्मा करिब २० हप्ता (~५ महिना)।

## MVP मा के हुन्छ (पुस्तक अनुसार)

- **एप:** Android पहिलो, React Native (Expo)
- **Login:** फोन OTP (Sparrow / Aakash SMS) + पछि Google login
- **Onboarding:** भाषा, OTP, व्यवसाय प्रकार (mode), विवरण, सोसल जोड्ने, brand kit, पोस्ट लय
- **सोसल:** Facebook + Instagram मात्र (TikTok/YouTube/X पछि)
- **Create:** एक लाइन, फोटो, बोलेर (voice), offer
- **Review/Editor (सरल):** preview, ३ variant, quick fix, approve
- **Schedule + auto-post**, सरल पात्रो
- **Hub:** खाता, brand kit
- **प्लान:** Free + Basic, eSewa / Khalti
- **Mode:** Simple (कृषि) र Business
- **Sector pack:** ३–४ वटा (प्रस्ताव: पसल, रेस्टुरेन्ट, ब्युटी सैलुन, स्कुल/कोचिङ)

पछि मात्र: Replies, Insights, Agency, Enterprise, Video Studio, Market (IPO), iOS।

## प्रविधि (stack)

| भाग | के प्रयोग गर्ने | खर्च |
|---|---|---|
| मोबाइल एप | Expo SDK 58 (React Native), Expo Router, TypeScript | निःशुल्क |
| Database, login, storage | Supabase (PostgreSQL + Auth + Storage) | निःशुल्क tier |
| सानो server काम | **Supabase Edge Functions** (SMS, AI, posting) | निःशुल्क tier (महिनामा ५ लाख call) |
| AI text | Claude Haiku 5.5 (सामान्य), Sonnet 5.5 (गाह्रो/safety) | प्रयोग अनुसार |
| OTP SMS | Sparrow SMS (वा Aakash SMS), Supabase "Send SMS Hook" बाट | रु. ०.५–१.४ / SMS |
| भुक्तानी | eSewa, Khalti | कमिसन मात्र |
| Build | EAS Build (निःशुल्क tier) | निःशुल्क |

**एउटा निर्णय:** पुस्तकमा "सानो Node.js server" छ। सुरुमा छुट्टै server नचलाई
Supabase Edge Functions मै काम गर्छौँ, किनकि त्यो निःशुल्क छ र चलाइराख्नु पर्दैन।
Video (ffmpeg) जस्तो भारी काम आएपछि मात्र Node server थप्ने।

---

## हप्ता अनुसार काम

### चरण ० — तयारी (Rks ले समानान्तर रूपमा, अहिले नै सुरु)
- फर्म दर्ता, PAN, बैंक खाता
- Meta Business Verification सुरु (धेरै समय लाग्छ — हप्ता ४ अघि सुरु गर्नु राम्रो)
- eSewa / Khalti merchant आवेदन
- Sparrow SMS खाता (OTP का लागि)
- Google Play developer खाता ($२५, हप्ता १८ अघि)

### हप्ता १–२ — आधार (अहिले चलिरहेको)
- [x] `app/` मा Expo एपको ढाँचा (skeleton), prototype कै रङ र font
- [x] Supabase database को पहिलो schema (profiles, businesses) + सुरक्षा नियम (RLS)
- [x] फोन OTP login को code (Supabase Auth + Sparrow SMS hook)
- [x] Welcome → फोन नम्बर → OTP → व्यवसाय प्रकार → Home
- [x] **Rks:** Supabase project बनाउने, key हाल्ने, test नम्बरले login जाँच्ने (१४ डिसेम्बर)
- [ ] **Rks:** फोनमा Expo Go बाट एप चलाएर हेर्ने

### हप्ता ३ — Onboarding पूरा
- व्यवसाय विवरण (नाम, जिल्ला, फोन), brand kit (logo, रङ), पोस्ट लय
- सबै Supabase मा save, Hub मा फेरि बदल्न मिल्ने
- भाषा (नेपाली / English) छनोट सबै स्क्रिनमा

### हप्ता ४–५ — Facebook + Instagram जोड्ने
- Meta developer app, Facebook Login (OAuth) — पासवर्ड कहिल्यै नलिने
- Page र Instagram Business खाता छान्ने, token encrypt गरेर राख्ने
- "जोडिएको खाता हटाउने" बटन
- **Rks:** Meta developer app बनाउने

### हप्ता ६–७ — Create (AI caption)
- एक लाइन → Claude Haiku ले ३ variant (नेपाली/English), Edge Function बाट
- फोटो upload (Supabase Storage), फोटो हेरेर caption
- Sector pack अनुसार prompt (पसल, रेस्टुरेन्ट, सैलुन, स्कुल)
- AI खर्च नाप्ने (लक्ष्य: एउटा व्यवसायको रु. १५० / महिना भन्दा कम)
- **Rks:** Anthropic API key

### हप्ता ८ — बोलेर (voice) र Offer
- Speech-to-text २–३ provider नेपालीमा जाँचेर एउटा छान्ने
- Offer builder (छुट, मिति, मूल्य) → तयार पोस्ट

### हप्ता ९ — पोस्टको image
- Template अनुसार 4:5 र 1:1 image (brand रङ, logo)
- Sector pack का ३–४ template हरेक सेक्टरलाई

### हप्ता १०–११ — Review, approve र auto-post
- Facebook / Instagram preview, quick fix, safety check (दाबी, ब्याजदर)
- Approve बिना केही पनि नजाने; approve को रेकर्ड (को, कहिले)
- Schedule (pg_cron) + retry, पोस्ट भयो/भएन notification

### हप्ता १२ — सरल पात्रो
- हप्ता/महिना view, चाडपर्व चिनो, राम्रो समय सुझाव

### हप्ता १३ — Simple मोड (कृषि)
- ठूला बटन, नेपाली पहिलो, "फोटो खिचेर पोस्ट बनाउनुहोस्"
- Viber / WhatsApp मा फोनको share बटनबाट पठाउने (API चाहिँदैन)

### हप्ता १४–१५ — प्लान र भुक्तानी
- Free र Basic प्लान, पोस्ट सीमा
- eSewa र Khalti (पहिले test/sandbox, merchant पाएपछि live)

### हप्ता १६ — Hub र गोपनीयता
- सोसल खाता, brand kit, content नियम, भाषा
- Privacy policy, terms, "मेरो डाटा मेटाउनुहोस्" (वैयक्तिक गोपनीयता ऐन, २०७५)

### हप्ता १७ — सुरक्षा र test
- Security review, automatic test, RLS जाँच
- Meta App Review का लागि screencast र submit

### हप्ता १८–१९ — Play Store internal testing
- EAS Build बाट Android build, internal testing track
- ५–१० जना चिनेका व्यवसायलाई दिएर bug fix

### हप्ता २० — Pilot सुरु
- २०–५० वास्तविक व्यवसाय (पसल, रेस्टुरेन्ट, स्कुल, IPO Nepal)
- KPI: signup → पहिलो पोस्ट approve ६०%+, edit बिना approve ५०%+

---

## Rks ले बनाउनुपर्ने खाता / key (कहिले चाहिन्छ)

| कुरा | कहिले | किन |
|---|---|---|
| Supabase project | हप्ता १ (अहिले) | Database र login |
| Sparrow SMS token | हप्ता २–३ | साँचो OTP SMS (त्यो बेलासम्म test नम्बरले चल्छ) |
| Meta developer app | हप्ता ४ | Facebook/Instagram जोड्न |
| Anthropic API key | हप्ता ६ | AI caption |
| eSewa / Khalti merchant | हप्ता १४ | भुक्तानी |
| Google Play खाता ($२५) | हप्ता १८ | Play Store |

**Key कहिल्यै GitHub मा नराख्ने।** `.env` file मा मात्र राख्ने (त्यो git मा जाँदैन)।
