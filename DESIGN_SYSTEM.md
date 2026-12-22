# DESIGN SYSTEM — AHMAD SAEED (V5)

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
| `--overlay-bg` / `--bg-overlay` | `rgba(252, 252, 252, 0.9)` | `rgba(10, 10, 10, 0.88)` | Frosted About / Contact / Trailer overlays |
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
- Static HTML metadata, `sitemap.xml`, `robots.txt`, and `og.png` remain English / Arabic only.
- `/admin/` is unlinked from public navigation, disallowed in `robots.txt`, and served with `X-Robots-Tag: noindex, nofollow`.

---

## 4. Persistent Frame & Header

- Fixed transparent header (`site-header-fixed`, pinned via `view-transition-name: site-header`); adds a subtle frosted canvas backing (`bg-[var(--bg)]/85 backdrop-blur-[6px]`) on subpages.
- Start: brand name (`AHMAD SAEED` / `أحمد سعيد` / `احمد شفیعی`).
- Home-only floating toggle (`Vertical / Horizontal`) revealed once the preloader completes.
- End: `FILMOGRAPHY` / `ABOUT` / language switcher / theme square toggle (`.theme-square` outlined in light mode, filled in dark mode).
- Bottom-start: `10px` monospace scroll progress indicator.
- Bottom-end: fixed `CONTACT` trigger (`site-contact-fixed`, pinned via `view-transition-name: site-contact`).
- Rendered completely separately on `/admin/` (the public shell is bypassed on admin routes).

---

## 5. Preloader

- Full-screen canvas (`bg-[var(--bg)]`) playing once per full document load or refresh (suppressed during internal SPA navigations by `preloaderState.ts`).
- Starts as a centered `10 × 10px` crosshair square that fills dark, expands into a thin horizontal bar, fans out 10 project thumbnails into a horizontal row, tilts into a vertical stack, and expands directly into the pixel-matched `HomeFilmstrip` resting dimensions and parallax offsets (`scale(1.24)`).
- Click, wheel, touchmove, or keydown skips immediately.
- Users with `prefers-reduced-motion: reduce` skip the preloader entirely.

---

## 6. Home — Locked `100svh` Virtual Infinite-Loop Aperture

- Full-viewport locked stage (`HomeFilmstrip.tsx`) driven by continuous virtual scroll coordinates with `LERP = 0.085` smoothing and `SNAP_IDLE_MS = 140` magnetic snap to the nearest project frame.
- Alternating frame aspect ratios: even frames `4 / 3` (`clamp(290px, 24.5vw, 430px)`), odd frames `4 / 5` (`clamp(230px, 18.5vw, 330px)`), scaled by `SLIDER_SCALE = 1.38` in horizontal mode.
- Inner image parallax (`scale(1.24)`) runs continuously relative to frame distance from optical center.
- **Vertical (`list`) mode:** flanked by fixed start/end side indexes (`01–05` and `06–10`) whose opacity interpolates continuously via circular distance from the active frame.
- **Horizontal (`slider`) mode:** side indexes hide and a minimal **flat horizontal wheel-picker** fades in at the bottom (`mask-image` edge fade, `01/` mono index + title) that snaps and navigates on click.

---

## 7. SVG Pixel-Contrast Crosshair

- Centered `10 × 10px` interactive crosshair button anchored at `left-1/2 top-1/2`, revealed after the preloader completes.
- Uses `backdrop-filter: grayscale(1) invert(1) contrast(999)` clipped into a 1px hollow frame (filling solid on hover) so every pixel dynamically renders pure black or pure white against live photography underneath.
- Companion masked label (`OPEN PROJECT` / `عرض المشروع` / `مشاهده پروژه`) uses an inline `<svg><mask id="crosshair-text-mask">` with the exact same per-pixel B/W backdrop filter, sliding up on crosshair hover.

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

- Frosted full-screen overlays (`--overlay-bg`, backdrop blur) for **About**, **Contact**, and **Trailer**.
- Focus-trapped, `Escape`-dismissed, scroll-locked via Lenis (`data-lenis-prevent`).
- Hidden scrollbars (`scrollbar-width: none`, zero webkit scrollbar chrome) paired with fixed-layout filmography tables so filters and language switches never trigger horizontal overflow.

---

## 11. Admin Panel (`/admin/`)

Unlinked, Persian RTL studio interface (`AdminApp.tsx`, `AdminGallery.tsx`, `AdminAnalytics.tsx`) sharing the exact editorial monochrome tokens and self-hosted Vazirmatn typography:

- **Auth Gate:** `scrypt` password hashing + HMAC-signed `HttpOnly` session cookies (`ADMIN_PASSWORD` env or first-run setup UI).
- **Gallery Manager:** direct image upload (JPG / PNG / WebP / AVIF / safe SVG), cover selection, include/exclude toggle, Persian caption editing, drag-and-drop & arrow/first reordering, and live project page preview (16:9 cover, alternating rows, minimap) synced via `PUT /api/admin/gallery/:slug`.
- **Analytics Dashboard:** `24h` (hourly) / `7d` / `30d` / `90d` (daily Jalali) ranges, default bot & admin exclusion toggles, KPIs (views, unique visitors, avg dwell time, pages/session), browser/WebView, OS, device, and traffic-source breakdowns (including AI referrers), plus offline SVG maps for 178 world countries and all 31 Iran provinces (`src/data/geoMaps.json`).

---

## 12. Motion & Accessibility

- GSAP drives the preloader, side index reveals, and staggered transitions; Lenis handles smooth scrolling on subpages.
- Native `prefers-reduced-motion: reduce` disables animations, preloader, and view-transition durations.
- Focus outlines use `1px solid var(--ink)` at `3px` offset.
- Logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) ensure mirrored LTR / RTL fidelity; `.directional` icons flip horizontally in RTL.
