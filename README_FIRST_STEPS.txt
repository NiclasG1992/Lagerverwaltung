NEUSTART (Clean Auth-Test)

1) Supabase einrichten
- app.supabase.com → New project
- Authentication → Providers → Email: ON, Allow signups: ON, Confirm email: OFF → Save
- Authentication → URL Configuration:
  Site URL: http://localhost:5173
  Redirect URLs: http://localhost:5173, http://127.0.0.1:5173 → Save

2) Projekt entpacken & .env anlegen (neben package.json):
VITE_SUPABASE_URL=https://DEINPROJEKT.supabase.co
VITE_SUPABASE_ANON_KEY=DEIN_ANON_KEY

3) Starten
npm install
npm run dev
→ Browser: http://localhost:5173

4) Test
- "Konto erstellen" mit E-Mail & Passwort (>=6 Zeichen)
- Danach "Eingeloggt ✅" sehen
