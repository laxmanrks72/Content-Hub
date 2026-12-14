# Supabase setup (एकपटक मात्र)

Supabase ले database, login र storage दिन्छ। निःशुल्क tier मै सुरु गर्ने।

## १. Project बनाउने
1. https://supabase.com मा sign up (GitHub बाट सजिलो)।
2. **New project** → नाम `content-hub`, region **Mumbai (ap-south-1)** (नेपालको नजिक), बलियो database password (आफूसँग सुरक्षित राख्ने)।
3. **Project Settings → API Keys** बाट दुईटा कुरा copy गर्ने:
   - Project URL (`https://xxxx.supabase.co`)
   - **Publishable key** (`sb_publishable_...`) — यो एपमा राख्न सुरक्षित छ
   - ⚠️ `service_role` / secret key कहिल्यै एपमा वा GitHub मा नराख्ने।

## २. Database schema
**SQL Editor → New query** मा `migrations/` folder का हरेक `.sql` file क्रमैसँग (नाम अनुसार, पुरानोबाट नयाँ) paste गरेर **Run**:
1. `20261214000000_init.sql`
2. `20261214010000_grants.sql`

नयाँ migration file आएपछि त्यो मात्र Run गर्ने।

## ३. फोन login (OTP)
**Authentication → Sign In / Providers → Phone** खोल्ने र Enable गर्ने।

### Test नम्बर (SMS खर्च बिना, अहिले नै)
Phone provider भित्र **Test phone numbers and OTPs** मा थप्ने, जस्तै:
`9779800000001=123456`
अब एपमा `9800000001` हालेर `123456` कोडले login हुन्छ। SMS जाँदैन, पैसा लाग्दैन।

### साँचो SMS (Sparrow SMS token पाएपछि)
1. **Edge Functions → Deploy a new function → Via editor**, नाम `send-sms`,
   `functions/send-sms/index.ts` को code paste गर्ने। **Verify JWT: OFF** गर्ने।
2. **Authentication → Hooks → Send SMS hook → HTTPS**, URL:
   `https://<project-ref>.supabase.co/functions/v1/send-sms`
   त्यहाँ **Generate secret** थिच्ने र secret copy गर्ने।
3. **Edge Functions → Secrets** मा थप्ने:
   - `SEND_SMS_HOOK_SECRET` = माथिको secret (`v1,whsec_...`)
   - `SPARROW_TOKEN` = Sparrow ले दिएको token
   - `SPARROW_FROM` = Sparrow ले स्वीकृत गरेको sender नाम

## ४. एपमा key राख्ने
`app/.env.example` लाई `app/.env` नाममा copy गरेर URL र publishable key भर्ने।
`.env` GitHub मा जाँदैन।

## ५. Facebook + Instagram जोड्ने (हप्ता ४–५)
1. Meta developers मा app "Content Hub" (use cases: *Manage everything on your Page* र
   *Manage messaging & content on Instagram → API setup with Facebook login*)।
2. Meta app → **Facebook Login → Settings → Valid OAuth Redirect URIs** मा:
   `https://zirvojnukcpytxuvgvby.supabase.co/functions/v1/meta-callback`
3. Supabase Edge Functions Secrets: `META_APP_ID`, `META_APP_SECRET`, `TOKEN_ENCRYPTION_KEY`
   (३२ random bytes, base64 — token encrypt गर्न र login को state sign गर्न)।
4. SQL Editor मा `migrations/20261214030000_social_accounts.sql` Run।
5. Functions deploy (यो कम्प्युटरबाट, `npx supabase login` पछि):
   ```
   npx supabase functions deploy meta-start meta-callback --project-ref zirvojnukcpytxuvgvby
   ```
