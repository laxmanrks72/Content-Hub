# Content Hub team admin

Team-only web page. Open `index.html` in a browser (no build step).

- **Demo mode** (default): sample data, saved only in this browser.
- **Real data**: tap "Use real data (Supabase)" on the login screen, then log in with a team email and password.
  Setup steps: `supabase/README.md`, section 7. Tables: `supabase/migrations/20261218000000_admin.sql`.

Files: `index.html` (the page), `config.js` (Supabase URL + publishable key),
`nepdate.global.js` (@nepdatejs/core 0.1.2, BS ⇄ AD dates, MIT), `supabase.js` (@supabase/supabase-js 2.120.0 UMD, MIT).
