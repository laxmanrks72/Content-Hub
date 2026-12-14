# Content Hub — मोबाइल एप (Expo)

साँचो एप यहाँ छ। `../prototype/` चाहिँ UI को नमुना मात्र हो।
योजना: [`../docs/mvp-plan.md`](../docs/mvp-plan.md) · Database: [`../supabase/README.md`](../supabase/README.md)

## पहिलो पटक चलाउने
1. Node.js 20+ चाहिन्छ।
2. यो folder मा:
   ```
   npm install
   ```
3. `.env.example` लाई `.env` नाममा copy गरेर Supabase URL र publishable key भर्ने।
4. चलाउने:
   ```
   npx expo start
   ```
5. फोनमा Play Store बाट **Expo Go** हालेर terminal मा देखिएको QR code scan गर्ने।
   (फोन र कम्प्युटर एउटै Wi-Fi मा हुनुपर्छ।)

## Login जाँच्ने (SMS खर्च बिना)
Supabase मा test नम्बर `9779800000001=123456` थपेपछि एपमा `9800000001` र कोड `123456`।

## Folder
- `src/app/index.tsx` — login अवस्था हेरेर सही स्क्रिनमा पठाउँछ
- `src/app/(auth)/` — welcome, फोन नम्बर, OTP कोड
- `src/app/onboarding/` — व्यवसाय प्रकार, विवरण, brand kit, पोस्ट लय, तयार
- `src/app/(tabs)/` — Home, Create, पात्रो, Hub
- `src/lib/` — Supabase client, login (auth), भाषा (lang)
- `src/constants/` — रङ/font (prototype बाट), व्यवसाय प्रकार

## जाँच
```
npx tsc --noEmit
npx expo lint
```

## फोनमा update पठाउने (EAS Update)

JS मात्र बदलिएको छ भने नयाँ APK चाहिँदैन। `app/` मा:

```bash
set -a; . ./.env; set +a
npx eas-cli update --channel preview --environment preview --platform android --message "के बदलियो"
```

`.env` load नगरी चलाए bundle मा Supabase URL जाँदैन र app बिग्रन्छ। publish पछि
`grep -ao "https://[a-z]*\.supabase\.co" dist/_expo/static/js/android/*.hbc` ले सही URL देखाउनुपर्छ।
