# DESIGN SYSTEM — AHMAD SAEED (V7.0.0)

Stark editorial minimalism for a bilingual EN / AR executive producer and format creator, with a gated Persian producer preview and a matching unlinked `/admin/` studio panel. The site behaves like a printed portfolio and darkroom aperture: neutral surfaces, restrained typography, hairline rules, and imagery treated as exhibits.

---

## 1. Core Tokens (Light & Dark)

Theme state lives in `ThemeContext.tsx` (`localStorage` key `as-theme`), bootstrapped synchronously in `<head>` before first paint to avoid flicker and applied via `html[data-theme="light" | "dark"]`.

| Token | Light (`#FCFCFC`) | Dark (`#0A0A0A`) | Use |
| :--- | :--- | :--- | :--- |
| `--bg` / `--bg-canvas` | `#fcfcfc` | `#0a0a0a` | Page canvas |
| `--surface` / `--bg-surface` | `#f7f7f7` | `#151515` | Subtle image/panel backing |
| `--ink` / `--ink-primary` | `#111111` | `#f2f2f2` | Active titles, body ink, crosshair seed |
| `--ink-secondary` | `#555555` | `#a3a3a3` | Editorial body copy |
| `--ink-muted` | `#9e9e9e` | `#6e6e6e` | Inactive navigation, table metadata |
| `--hairline` / `--border-hairline` | `rgba(17, 17, 17, 0.12)` | `rgba(242, 242, 242, 0.14)` | Rules, borders, minimap frame |
| `--overlay-bg` / `--bg-overlay` | `rgba(252, 252, 252, 0.84)` | `rgba(10, 10, 10, 0.80)` | Frosted About+Contact / Trailer / Lightbox overlays (`blur(6px)`) |
| `--header-h` | `64px` | `64px` | Fixed header reference height |
| `color-scheme` | `light` | `dark` | Native browser UI sync |

Colors transition cleanly over `250ms ease`. No warm-beige surfaces, decorative shadows, loud accent colors, or pill buttons.

---

## 2. Self-Hosted Typography (Offline-Safe)

All webfonts are bundled locally under `src/app/fonts/` and loaded via `next/font/local` with `display: "swap"` — zero outbound Google Fonts requests at build or runtime:

| Family | File(s) | Subset / Weight | CSS Variable | Role |
| :--- | :--- | :--- | :--- | :--- |
| Inter | `inter-latin.woff2` | Latin (`100 900` variable; used 400/500/600) | `--font-inter` | English UI & headings |
| JetBrains Mono | `jetbrains-mono-latin.woff2` | Latin (`100 800` variable; used 400/500) | `--font-mono` | Index numbers, eyebrows, tags, scroll progress |
| IBM Plex Sans Arabic | `ibm-plex-sans-arabic-400.woff2`, `ibm-plex-sans-arabic-500.woff2` | Arabic (400, 500) | `--font-arabic` | Arabic RTL UI & copy |
| Vazirmatn | `vazirmatn-arabic.woff2` | Arabic/Persian (`300 500` variable) | `--font-fa` | Persian RTL preview & `/admin/` panel |

- `--font-current-arabic` switches from `--font-arabic` to `--font-fa` when `html[lang="fa"]`.
- Navigation & index titles: `clamp(9.5px, 0.72vw, 12px)` uppercase with `0.06em` tracking (EN); `13px` medium with no uppercase/tracking (AR / FA).
- Editorial page titles cap at `clamp(24px, 3.2vw, 40px)`.
- Persian and Arabic receive `dir="rtl"`, logical CSS properties, and zero synthetic bolding.

---

## 3. Language Preview & Privacy Boundary

- Languages: `EN / عربي / فارسی`, controlled by `ENABLE_PERSIAN_PREVIEW` in `src/data/site.ts`.
- English and Arabic strictly preserve the public identity **Ahmad Saeed / أحمد سعيد**.
- Persian preview copy lives exclusively in `src/data/fa.ts` and client UI.
- Static HTML metadata, server-injected Open Graph / Twitter Cards, JSON-LD (`WebSite` + `Person`), dynamic `sitemap.xml`, `robots.txt`, and `og.png` remain strictly English / Arabic only (zero Persian name or private orgs).
- Google (`google-site-verification`) and Bing (`msvalidate.01`) tokens are injected server-side into raw HTML `<head>` for zero-redeploy verification.
- `/admin/` is unlinked from public navigation, disallowed in `robots.txt`, excluded from `/sitemap.xml`, and served with `X-Robots-Tag: noindex, nofollow`.

---

## 4. Strict 4-Corner Persistent Navigation

- **Top-Start** (Top-Right in FA/AR, Top-Left in EN): brand link (`AHMAD SAEED` / `أحمد سعيد` / `احمد شفیعی`).
- **Top-End** (Top-Left in FA/AR, Top-Right in EN): single horizontal controls cluster containing:
  1. Home-only view toggle (`Vertical / Horizontal` / `عمودی / افقی`).
  2. Color theme toggle (`.theme-square` outlined in light mode, filled in dark mode; compact square on narrow mobile).
  3. **Globe language popover** (`GlobeIcon` 14px SVG stroke) opening a borderless dropdown (`فارسی`, `العربية`, `English`), closing on selection, outside click, or `Escape`.
- **Bottom-Start**: plain `FILMOGRAPHY` / `الأعمال` / `فیلموگرافی` link.
- **Bottom-Center** (inner scrollable pages only): `10px` monospace scroll progress (`0%–100%`).
- **Bottom-End**: plain `ABOUT` / `نبذة` / `درباره` trigger opening the merged **About & Contact** overlay (`ContactOverlay.tsx` removed).
- Mobile header (`< 768px`) keeps a subtle frosted backdrop (`bg-[var(--bg)]/80 backdrop-blur-md`) on ALL pages including Home, staying on one clean row with zero wrap or overlap.
- Public shell is completely bypassed on `/admin/`.

---

## 5. Preloader

- Full-screen canvas (`bg-[var(--bg)]`) playing once per full document load or refresh (suppressed during internal SPA navigations by `preloaderState.ts`).
- Calmer ~`2.4s–2.6s` choreography using smooth `power2.inOut` / `expo.inOut` curves: centered `10 × 10px` crosshair square fills dark, expands into a thin horizontal bar, fans out 10 thumbnails, tilts into a vertical stack, and expands directly into the pixel-matched `HomeFilmstrip` resting dimensions and aperture parallax offsets (`scale(1.34)`, `yPercent: -normalized * 24`).
- Click, wheel, touchmove, or keydown skips immediately.
- Users with `prefers-reduced-motion: reduce` skip the preloader entirely.

---

## 6. Home — Locked `100svh` Virtual Infinite-Loop Aperture

- Full-viewport locked stage (`HomeFilmstrip.tsx`) driven by continuous virtual scroll coordinates with `LERP = 0.058` liquid inertia and `SNAP_IDLE_MS = 220` magnetic settle.
- Alternating frame aspect ratios: even frames `4 / 3` (`clamp(290px, 24.5vw, 430px)`), odd frames `4 / 5` (`clamp(230px, 18.5vw, 330px)`), scaled by `SLIDER_SCALE = 1.38` in horizontal mode.
- Deeper internal aperture parallax (`scale(1.34)`, travel `-normalized * 24%`, velocity skew `±3.5deg`) synced 1:1 with the preloader handoff.
- **Vertical (`list`) mode:** flanked by fixed start/end side indexes (`01–05` and `06–10`) whose opacity interpolates continuously via circular distance from the active frame.
- **Horizontal (`slider`) mode:** side indexes hide and a minimal **flat horizontal wheel-picker** fades in at the bottom (`mask-image` edge fade, `01/` mono index + title) that snaps and navigates on click.

---

## 7. SVG Pixel-Contrast Crosshair

- **Desktop (`(hover: hover) and (pointer: fine)` and `>= 768px`):** both the `10 × 10px` square and the `OPEN PROJECT` / `عرض المشروع` / `مشاهده پروژه` label remain completely hidden (`opacity: 0`) unless hovering the active center card after the preloader completes.
- **Mobile / Touch (`< 768px` or `(hover: none)`):**
  - **Vertical mode:** square remains visible after preloader finishes with the **active centered project title** rendered cleanly beside it using the exact same per-pixel pure B&W SVG backdrop-filter mask.
  - **Horizontal mode:** center square and crosshair overlay are completely hidden (the bottom wheel-picker displays project titles).

---

## 8. Header-Pinned View Transitions

- Internal route navigations intercept same-origin links through `navigateWithTransition` (`src/lib/viewTransition.ts`).
- `::view-transition-group(site-header)` and `::view-transition-group(site-contact)` remain pinned at `z-index: 2000` with `animation: none`, while the root page executes a `1.25s cubic-bezier(0.86, 0, 0.07, 1)` curtain transition (`page-exit` scales down to `0.9` / `0.25` opacity; `page-enter` wipes upward via `clip-path: inset(100% 0 0 0)` → `inset(0)`).
- Reduced-motion collapses transition durations to `0.001ms`.

---

## 9. Project Detail, Lightbox & Floating Minimap

- Compact editorial header with return cue, title/synopsis, borderless metadata, and underlined trailer trigger.
- Dynamic gallery powered by `/api/gallery` with static fallback: hero `16:9` frame followed by alternating **2-up pairs** and **wide single frames**.
- Frameless floating minimap track on desktop with a gliding 1px ink frame synced to scroll position and drag-to-scrub support.
- Fullscreen lightbox with smooth 300ms opacity transition, RTL-aware `ArrowLeft` / `ArrowRight` stepping, `Escape` dismissal, and Lenis scroll lock.
- Closing next / previous project navigation links with generous vertical breathing room.

---

## 10. Overlays & Layout Stability

- Frosted full-screen overlays (`--overlay-bg`, restrained `blur(6px)`) for **About & Contact (merged)**, **Trailer** (supports real MP4/WebM or YouTube/Vimeo/Aparat embeds with NDA fallback), and **Lightbox**.
- **Click-anywhere close:** clicking anywhere on an overlay (including static text or whitespace) dismisses it smoothly, ignoring only interactive controls (`a`, `button`, `video`, `iframe`, inputs, `[data-overlay-interactive]`) and active text selections.
- Hidden scrollbars (`scrollbar-width: none`, zero webkit scrollbar chrome) paired with fixed-layout filmography tables so filters and language switches never trigger horizontal overflow.

---

## 11. Zero-Redeploy Admin CMS (`/admin/`)

Unlinked, Persian RTL studio interface (`AdminApp.tsx`) with five tabs sharing the exact editorial monochrome tokens and self-hosted Vazirmatn typography:

- **Auth Gate:** `scrypt` password hashing + HMAC-signed `HttpOnly` session cookies (`ADMIN_PASSWORD` env or first-run setup UI).
- **Analytics Dashboard (`AdminAnalytics.tsx`):** `24h` / `7d` / `30d` / `90d` ranges, default bot & admin exclusion, KPIs, browser/device/source breakdowns, and offline SVG maps (178 countries + 31 Iran provinces).
- **Gallery Manager (`AdminGallery.tsx`):** upload, cover selection, drag-and-drop reorder, **trilingual captions (`fa / en / ar`)**, and live preview synced via `/api/gallery`.
- **Projects CMS (`AdminProjectsCMS.tsx`):** edit all 10 flagship projects in `fa / en / ar` (title, logline, tagline, role, format, episodes, duration, year, genre, broadcast status, **Trailer URL**, mechanics, key figures, festivals).
- **Filmography CMS (`AdminFilmographyCMS.tsx`):** add, edit, reorder, delete, and link entries to project slugs in `fa / en / ar`.
- **Site & About CMS (`AdminSiteCMS.tsx`):** brand name & role per language (including one-click Persian brand switch between «احمد شفیعی» and «احمد سعید»), live `enablePersian` toggle, About bio, manifesto, metrics, festivals, merged Contact details, NDA trailer note, and JSON backup export/import + section/full reset via `/api/admin/content`, `/api/admin/content/reset`, `/api/admin/backup`, and `/api/admin/backup/restore`.

---

## 12. Motion & Accessibility

- GSAP drives the preloader, side index reveals, and staggered transitions; Lenis handles smooth scrolling on subpages.
- Native `prefers-reduced-motion: reduce` disables animations, preloader, and view-transition durations.
- Focus outlines use `1px solid var(--ink)` at `3px` offset.
- Logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) ensure mirrored LTR / RTL fidelity; `.directional` icons flip horizontally in RTL.

---

## 13. V7.0.0 Engineering & UX Additions

- **Preloader alignment:** Stage 4 snaps every card plumb-vertical on exact `centerX` with `rotate: 0` and zero tilt; Stage 5 only begins expanding into final frame dimensions after the entire stack is aligned.
- **Synchronized view morph:** `HomeFilmstrip` anchors the active centered card at optical `(0, 0)` across Vertical ↔ Horizontal (`progress 0↔1`, `0.72s`, `power3.inOut`). Side-index opacity and horizontal wheel opacity are painted from the same GSAP progress value; vertical side-index visibility is `clamp(1 - progress * 4.5, 0, 1)` with `pointer-events: none` at zero.
- **Mobile sharp-boundary title wipe:** On `< 768px` / touch vertical mode, the fixed center title box stacks per-slide masked layers clipped every RAF frame with `clip-path: inset(clipTop 0 clipBottom 0)` locked to each slide's real frame border; mobile horizontal hides the crosshair completely.
- **Device-aware light-first theme:** `as-theme` manual choice wins; otherwise OS `prefers-color-scheme` is read synchronously in the head bootstrap (light fallback) with zero FOUC. Header theme and globe controls share a `32×32px` hit area with `17px` 1.5px-stroke icons; dark shows the Moon, light shows the Sun.
- **Localized URL SEO:** Static `/en/`, `/ar/`, `/fa/` home, filmography, and project routes; root `/` renders English with canonical `/en/`; legacy `/filmography/` and `/projects/<slug>/` 301 to `/en/...`. Server injects language-correct `<html lang dir>`, localized title/description/og:*, self canonical, full `hreflang` (en/ar/fa/x-default), and JSON-LD from live `/data/content.json`. `/sitemap.xml` lists all published localized URLs with `xhtml:link` alternates, excluding hidden projects and `/admin/`. The SEO toggle `اجازه ایندکس زبان فارسی در گوگل (Index /fa/)` emits `X-Robots-Tag: noindex, follow` on `/fa/*` and removes `/fa/*` from the sitemap when off.
- **Verified analytics:** `TelemetryTracker` sends a JS visit beacon on initial load and every SPA transition (dedup token, viewport/screen, session, referrer, UTM, language). Raw HTML hits are stored as `verified_js: false` and grouped with bots/scanners; default dashboard counts only deduped `verified_js: true` non-bot visits. UA filters cover probes, scanners, SEO/AI/social crawlers, and HTTP libraries. Admin has a confirmed Clear Analytics action.
- **CMS & empty-value integrity:** Projects support `hidden` (omitted from Home/Filmography/nav/public API/sitemap; public 404, admin still edits). Default still captions are empty strings; captions render only when trimmed non-empty. Explicit empty localized strings (`""`) always win over English/legacy fallbacks, including Persian fields cleared in admin.
- **Admin redesign:** Three-tier tonal admin workspace (`#0C0D10`/`#F3F4F6` canvas, `#14161B`/`#FFFFFF` cards, `#1B1E25`/`#F8F9FB` inset inputs), 220px sidebar in RTL with mobile drawer, contextual sticky save bar, project master-detail workspace with three sub-tabs, filmography table + slide-over editor, grouped site/SEO cards with live portrait orientation and Telegram preview, and a live `/data` disk-persistence status indicator.
