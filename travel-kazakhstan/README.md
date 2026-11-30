# TRAVEL KAZAKHSTAN

A bilingual (**KZ** default / **RU**) multi-page tourism portal, built for the *Coding* tier of a No-Code / Low-Code / Coding comparison.

**Stack:** Vite · React 19 · TypeScript · react-router-dom 7 · Tailwind CSS 3 · lucide-react · self-hosted Inter and Noto Serif Display. Noto Serif Display includes the Cyrillic-ext glyphs that Kazakh needs: Ә Ғ Қ Ң Ө Ұ Ү Һ І.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + static build into dist/
npm run preview   # serve dist/
```

## Routes
| Path | Page |
|---|---|
| `/` | Hero with quick search (→ `/tours` with filters applied), interactive SVG map with region spotlight, asymmetric featured grid, value strip, seasonal banner |
| `/destinations` | 21 landmarks; category and region filters; destination drawer (`?d=kolsai`) |
| `/regions` | Map plus region list; profile, access, duration, tours and hotels per region (`?r=east`) |
| `/tours` | 12 tours; region, duration, price, type, month and sort filters; itinerary modal (`?open=`); compare up to 3 side by side (`?compare=1`) |
| `/hotels` | 12 stays; region, type, stars and max-price filters; "Reserve room" → `/booking?hotel=` |
| `/booking` | 3-step validated form, live KZT price breakdown, receipt `KZ-TRV-YYYY-XXXX` (download/copy), "My bookings" |
| `/gallery` | Masonry grid by theme; lightbox with ← → Esc and swipe |
| `/about` | Mission, principles, figures, the No-Code / Low-Code / Coding comparison, photo credits |
| `/contact` | Office cards, map with office pins, inquiry form with instant validation, FAQ |

Filters and open dialogs are kept in the URL, so they can be shared and survive a reload.

## Deploy (static)
In this repository the app lives in `travel-kazakhstan/`, so set the **Root / Base directory** to `travel-kazakhstan` on Vercel or Netlify.

SPA fallbacks are included for both hosts, so deep links and reloads never return 404:
- `vercel.json`: rewrites all paths to `/index.html`;
- `netlify.toml` and `public/_redirects`: `/* /index.html 200`.

No environment variables are needed.

## Data and persistence
- All copy is stored as typed `{ kz, ru }` pairs in `src/i18n/ui.ts` and `src/data/*`, so the build fails if a translation is missing.
- `localStorage` keys `tk.*` store the language, the comparison list and bookings.
- A service worker (`public/sw.js`) caches the app shell and photos for offline use after the first visit.
- Hotels, prices, offices and phone numbers are **illustrative demo data**. Phone numbers deliberately use unassigned `000` blocks, and no payment is taken.

## Map
`src/data/map.ts` is generated from geoBoundaries KAZ ADM1/ADM2 (CC BY 4.0):
- oblasts are grouped into 11 tourism zones;
- Zhetysu is rebuilt from its 2022 districts;
- destination pins are placed at their real coordinates.

## Photos
`public/photos/` holds 28 Wikimedia Commons images (CC BY-SA / CC BY / CC0 / public domain), resized to 1600 px and 800 px.
- Every photo was checked by eye against its landmark.
- Authors and licences are in `public/photos/manifest.json`, shown on every image and listed on `/about#credits`.
- `src/data/photos.ts` is regenerated with `python3 scripts/gen-photos.py`.
- If an image fails to load, `<Img>` falls back to an inline SVG landscape, so no broken-image icon can appear.
- Torysh (Valley of Balls) has no usable Commons photo, so it shows that placeholder on purpose.
