# Sindhi News Auto-Post (100% FREE — koi API key nahi)

PNA Sindhi ke liye auto news system: Google News -> Sindhi translate (free, no-key) -> Notion approval -> asli article photo + template card -> Facebook + Instagram.

## Flow
1. `fetch-news` cron khabrein laata hai (Sindh > Pakistan > world), Sindhi translate karta hai, aur article ki **asli photo (og:image)** nikaal kar Notion mein **New** banata hai.
2. Aap Notion mein dekho -> **Approved**.
3. `generate-images` cron template card banata hai (photo upar, headline neeche, logo side) -> **Image Review**.
4. Aap card dekho -> **Ready to Post** (ya wapas Approved).
5. `post-social` cron FB + IG pe post karta hai -> **Posted**.

## Translation & Photo (dono FREE, koi key nahi)
- **Translation:** free Google Translate public endpoint (no API key), Sindhi = `sd`. Fail ho to MyMemory (free, no key) fallback. Dono fail ho to original text.
- **Photo:** har news article ki apni asli professional photo (Open Graph `og:image`) automatically nikaalti hai. Na mile to `public/default-photo.jpg`.

## Setup (one-time)

### 1. Notion
- notion.so/my-integrations -> New integration -> copy token -> `NOTION_TOKEN`.
- News Queue database -> ... -> Connections -> apni integration add karo.
- Database URL ka 32-char id -> `NOTION_DB_ID`.

### 2. Facebook + Instagram
- https://developers.facebook.com -> Business app.
- Ek Facebook Page + ek Instagram Business account (Page se linked).
- Permissions: pages_manage_posts, pages_read_engagement, instagram_basic, instagram_content_publish.
- Long-lived Page token -> `FB_PAGE_TOKEN`, Page id -> `FB_PAGE_ID`, IG business id -> `IG_USER_ID`.

### 3. Deploy on Vercel
1. Is repo ko Vercel pe import karo.
2. Vercel project -> Storage -> create **Blob** store (free). `BLOB_READ_WRITE_TOKEN` khud add ho jayega.
3. Project Settings -> Environment Variables -> `.env.example` wale saare keys daalo.
   - `PUBLIC_BASE_URL` = aapki deployed app ka URL.
   - `CRON_SECRET` = koi bhi random string.
4. Deploy. Crons khud chalna shuru ho jayenge.

## Manual test (deploy ke baad)
- `https://your-app.vercel.app/api/fetch-news?secret=YOUR_CRON_SECRET`
- `https://your-app.vercel.app/api/generate-images?secret=YOUR_CRON_SECRET`
- `https://your-app.vercel.app/api/post-social?secret=YOUR_CRON_SECRET`

## Assets (public/ mein daalein)
- template_base.png, logo.png, sindhi.ttf, default-photo.jpg (ye 4 binary files khud upload karein)

## Notes
- Translation aur photo dono ke liye **koi API key/account nahi chahiye**.
- Free Google Translate endpoint zyada traffic pe kabhi block kar sakta hai; us soorat mein MyMemory fallback chalta hai.
- Kisi khabar ki photo behtar chahiye to Notion ke Image field mein khud laga do (approve karne se pehle).
