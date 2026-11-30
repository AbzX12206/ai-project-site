# TRAVEL KAZAKHSTAN

A bilingual (**KZ** default / **RU**) multi-page tourism portal, built for the *Coding* tier of a No-Code / Low-Code / Coding comparison.

**Stack:** Vite · React 19 · TypeScript · react-router-dom 7 · Tailwind CSS 3 · framer-motion · lucide-react · self-hosted Inter and Noto Serif Display. Noto Serif Display includes the Cyrillic-ext glyphs that Kazakh needs: Ә Ғ Қ Ң Ө Ұ Ү Һ І.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + static build into dist/
npm run preview   # serve dist/
```

## Visual & motion system
- **Dark theme.** Obsidian canvas (`#0B0F14` / `#111720`) with frosted glass surfaces (`rgba(20,27,38,.72)` plus `backdrop-blur`) and white hairlines at 8% opacity.
  - Accents: Caspian turquoise `#14B8A6` and steppe amber `#F59E0B`.
  - Tokens live in `tailwind.config.js`. `color-scheme: dark` makes native selects, date pickers and scrollbars match.
- **App-style chrome.**
  - A glass header with a spring-animated active-route pill (shared `layoutId`).
  - A 2px scroll-progress bar.
  - A floating dock that appears on scroll, with quick search, the live comparison tray and scroll-to-top with a progress ring.
- **Motion** (`src/components/Motion.tsx`, framer-motion, animating only `transform` and `opacity`):
  - route crossfade and slide (`AnimatePresence mode="wait"`);
  - `ScrollReveal` (`whileInView`, once, 15% visible);
  - `Stagger` grids (0.06s cascade, replayed when filters change);
  - a parallax hero with word-by-word headline entrance;
  - `CountUp` counters on Home and About;
  - a spring-animated map spotlight, radar pulses on the active pin, and animated flight arcs between Astana, Almaty, Aktau and Turkistan;
  - photo zoom (1.06×, 500ms), turquoise border glow and spring press feedback on cards;
  - spring drawers and modals over a blurred backdrop.
- **Reduced motion.** `MotionConfig reducedMotion="user"`, CSS fallbacks, and the parallax, scroll-fade, flight dots and pin pulses switched off.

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
Import the repository into Vercel or Netlify as is; the project is at the repository root.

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
`public/photos/` holds 29 Wikimedia Commons images (CC BY-SA / CC BY / CC0 / public domain), resized to 1600 px and 800 px.
- Every photo was checked by eye against its landmark.
- Authors and licences are in `public/photos/manifest.json`, shown on every image and listed on `/about#credits`.
- `src/data/photos.ts` is regenerated with `python3 scripts/gen-photos.py`.
- If an image fails to load, `<Img>` falls back to an inline SVG landscape, so no broken-image icon can appear.
- Torysh (Valley of Balls) has no photo on Commons, so it uses an **illustrative** photo of the same kind of stone concretions near Bozzhyra (Mangystau). The destination panel labels it as such.
