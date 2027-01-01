# Portfolio — CV ke mutabiq updated (2027-01-01)

## Kya change hua
- Title: Senior Mobile App Developer & AI Content Creator (final CV jaisa)
- Founder of AppSense AI / Co-Founder of BeYou365 lines remove
- Stats: 5+ years, 10+ projects, 6+ live store apps, 2 platforms
- Services: Flutter App Development, AI UGC Ads & Video Ads, TikTok Automation & AI Content, Architecture & Integrations
- Experience: AI Content Creator (Aug 2026–Present), Codesinc, Evencir, Info Affinity — CV wali dates
- Skills: AI Content Creation, UGC Ads, TikTok Automation, Google Flow, CapCut, Claude, ChatGPT add
- Download CV button final CV se link
- Projects filter mein "AI Content" category add

## Admin side (admin.html)
Login: mfarhandev@gmail.com (Supabase Auth wala password)
Admin se add/edit/delete kar sakte hain:
- Project title, category (Apps / AI Content / AI Agents / Games)
- Short + full description
- Project image upload
- Android / Play Store link, iOS / App Store link
- Project URL (website / live demo)
- **Project video URL** (YouTube, TikTok, Vimeo ya MP4) — portfolio popup mein video play hoga
- Display order, Published/Draft

## Zaroori: Supabase ek dafa check karein
2027-01-01 ko check karne par Supabase project respond nahi kar raha tha (pause lagta hai).
1. supabase.com par login karke project Restore/Unpause karein
2. SQL Editor mein SUPABASE_SETUP.sql ka aakhri "Migration" wala hissa run karein (video_url column + ai-content category ke liye). Agar table pehle se nahi bana to poori file run karein
3. Authentication mein mfarhandev@gmail.com user maujood ho, warna bana lein

Jab tak Supabase band hai, portfolio khaali nahi dikhega — CV walay projects (BeYou365, BeYou365 Partner, Kluk, Daiary, Chat Genius, AI UGC Ads) fallback ke tor par show honge. Admin se pehla project add hote hi asal projects show hona shuru ho jayenge.

## Live karna
Ye static site hai: GitHub Pages / Netlify / Vercel / Cloudflare Pages, sab par chalegi.
GitHub Pages: repo mein sari files upload karein, Settings > Pages > branch select karein.
