# DESIGN SYSTEM — AHMAD SAEED (V3)

Stark editorial minimalism for a bilingual EN / AR executive producer and format creator, with a temporary Persian producer preview. The site behaves like a printed portfolio: white space, proportion, restrained type, and images treated as exhibits.

---

## 1. Core Tokens

| Token | Value | Use |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Gallery-white page |
| `--ink-primary` | `#111111` | Active titles, body ink |
| `--ink-secondary` | `#555555` | Editorial body copy |
| `--ink-muted` | `#B8B8B8` | Inactive navigation |
| Side index inactive | `#BDBDBD` | Home index columns |
| `--border-hairline` | `rgba(17,17,17,0.10)` | Table rules only |
| `--bg-overlay` | `rgba(255,255,255,0.88)` | Frosted overlays |

No beige surfaces, coloured accents, card fills, pill buttons or decorative shadows.

---

## 2. Typography

- English UI: Inter 400/500/600.
- English labels: JetBrains Mono 400.
- Arabic: IBM Plex Sans Arabic 400/500.
- Persian preview: Vazirmatn 300/400/500.
- Navigation: 11px uppercase / `0.08em` tracking (EN); 13px medium (AR / FA).
- Index titles: 11px uppercase (EN); 13px medium (AR / FA).
- Editorial body: 13–14px (EN); 13–14px with generous leading (AR / FA).
- Persian is `dir="rtl"` and receives no synthetic bolding.
- Page titles top out at 40px. No 60–96px marketing headlines.

---

## 3. Language Preview

- Languages: `EN / عربي / فارسی`.
- Persian is controlled by `ENABLE_PERSIAN_PREVIEW` in `src/data/site.ts`.
- The switcher has fixed-width items and no pills; active ink is `#111111`, inactive is `#B8B8B8`.
- English and Arabic keep the identity **Ahmad Saeed / أحمد سعيد**.
- Persian preview uses **احمد شفیعی / تهیه‌کننده و طراح فرمت** inside the FA UI only.
- Static metadata, sitemap, robots and `og.png` remain English / Arabic and never contain the Persian real name.
- Persian copy lives in the centralized `src/data/fa.ts` dictionary.

---

## 4. Persistent Frame

- Fixed transparent header. No border, no background, no shadow.
- Header safe padding: `pt-5 pb-4`.
- Start: `AHMAD SAEED` / `أحمد سعيد` / `احمد شفیعی`.
- Near start on Home only: plain `LIST / SLIDER` toggle.
- End: `FILMOGRAPHY` / `ABOUT` / language switcher.
- Bottom-end: plain `CONTACT`.
- Bottom-start: 10px monospace scroll percentage.
- No site footer.
- On narrow screens the view toggle and language switcher move to a second header row.

---

## 5. Preloader

- Pure white full-screen void.
- Ten project thumbnails, each `14 × 14px`, in one centred horizontal row with an `8px` gap and a 0–350ms staggered fade.
- A 150ms hold, then the row morphs into a centred vertical stack while the white veil fades.
- Total duration approximately 1.15 seconds. No text.
- The preloader plays on every full document load and browser refresh; it is suppressed during internal SPA navigation by a module-level in-memory flag.
- Reduced-motion users skip it entirely.

---

## 6. Home — Three-Column Filmstrip

- Opens directly into the filmstrip; no hero headline.
- Centre column width: `clamp(290px, 28vw, 430px)`.
- Frames: square `1:1`, edge-to-edge, zero gap, clean images with no badges or labels inside.
- `filmstrip-stage` uses symmetrical top and bottom padding so the first and tenth frames can both reach the optical centre.
- Inactive frames: `opacity: 0.92`, desaturated. Active frame: full vibrancy.
- Hover: `bg-black/25` scrim plus a borderless `OPEN PROJECT` label.
- Side indexes are fixed, full height, `px-8 lg:px-12`, with five rows on each side using `justify-between`.
- Inactive rows: `#BDBDBD`, transitioning over `250ms`; active or hovered rows: `#111111`.
- Side indexes receive a subtle GSAP scale/opacity entrance on view changes.
- Mobile: single clean column with index + title below each image.

---

## 7. Project Detail

- Return cue: micro-text `INDEX` / `الأعمال` / `فهرست`.
- Compact three-part header: 15–16px title + short synopsis; borderless metadata; underlined trailer action.
- Hero frame: `78vw` max, 16:9 crop.
- Mechanics and impact are borderless, compact and subordinate to the imagery.
- Gallery: alternating wide single frames and 2-up pairs, restrained captions, no boxes.
- Minimap: frameless floating stack of `36px` thumbnails with `4px` gaps; a single 1px ink frame glides over the active image.
- Closing next-project link is a restrained 13–15px editorial link with generous vertical space. No footer.

---

## 8. Overlays

- Full-screen white glass: `rgba(255,255,255,0.88)` with 12px blur.
- About: editorial bio, borderless metrics, festival list, direct contact. No gray cards.
- Contact: borderless inquiry types, direct email, response note. No gray cards.
- Titles cap around 32px. No centred marketing slogans.
- Close is plain text; overlays close on `Escape`, trap focus and restore it.
- Scroll is locked with Lenis only. No scrollbar-gutter is removed, so About / Contact / Trailer open with zero horizontal shift.

---

## 9. Layout Stability

- `html` always reserves the scrollbar gutter: `overflow-y: scroll; scrollbar-gutter: stable`.
- Filmography uses a fixed-layout table with explicit percentage columns so filters never move columns.
- No filter, overlay or language switch may cause horizontal overflow.
- Mobile layouts are verified at 360px and retain a clean gutter with no horizontal scroll.

---

## 10. Motion & Accessibility

- GSAP for the preloader, filmstrip entrances and slider transitions; Lenis for smooth scrolling.
- All motion respects `prefers-reduced-motion`.
- Focus outline: 1px ink at 3px offset.
- Logical properties throughout for LTR / RTL; directional arrows flip in Arabic and Persian.
- Arabic and Persian body copy use additional leading and size to protect diacritics and dots.
