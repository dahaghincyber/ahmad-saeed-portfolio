# DESIGN SYSTEM — AHMAD SAEED (V2)

Stark editorial minimalism for a bilingual EN / AR executive producer and format creator. The site behaves like a printed portfolio: white space, proportion, restrained type, and images treated as exhibits.

---

## 1. Core Tokens

| Token | Value | Use |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Gallery-white page |
| `--ink-primary` | `#111111` | Active titles, body ink |
| `--ink-secondary` | `#555555` | Editorial body copy |
| `--ink-muted` | `#B8B8B8` | Inactive navigation |
| Side index inactive | `#CCCCCC` | Home index columns |
| `--border-hairline` | `rgba(17,17,17,0.10)` | Table rules only |
| `--bg-overlay` | `rgba(255,255,255,0.92)` | Frosted overlays |

No beige surfaces, coloured accents, card fills, pill buttons or decorative shadows.

---

## 2. Typography

- English UI: Inter 400/500/600.
- English labels: JetBrains Mono 400.
- Arabic: IBM Plex Sans Arabic 400/500.
- Navigation: 11px uppercase / `0.08em` tracking (EN); 13px medium (AR).
- Index titles: 11px uppercase (EN); 13px medium (AR).
- Editorial body: 13–14px (EN); 14px with generous leading (AR).
- Page titles top out at 40px. No 60–96px marketing headlines.
- Arabic never receives synthetic bolding; weights stop at 500.

---

## 3. Persistent Frame

- Fixed transparent header. No border, no background, no shadow.
- Start: `AHMAD SAEED` / `أحمد سعيد`.
- Near start on Home only: plain `LIST / SLIDER` toggle. Active ink is `#111111`; inactive is `#B8B8B8`.
- End: `FILMOGRAPHY` / `ABOUT` / `EN / عربي`.
- Bottom-end: plain `CONTACT` / `تواصل`.
- Bottom-start: 10px monospace scroll percentage.
- No site footer.

On narrow screens the view toggle moves to a second header row so nothing overlaps.

---

## 4. Preloader

- Pure white full-screen void.
- Ten project thumbnails, each `18 × 24px`, in one centred horizontal row with an `8px` gap and a subtle staggered fade.
- The row contracts into a centred vertical stack, then the white layer fades into the live filmstrip.
- Total duration under 1.1 seconds. No text.

---

## 5. Home — Three-Column Filmstrip

- Opens directly into the filmstrip; no hero headline.
- Centre column width: `clamp(280px, 27vw, 440px)`.
- Frames: `4:3`, edge-to-edge, zero gap, clean images with no badges or labels inside.
- The first frame is optically centred in the viewport on desktop.
- Inactive frames: `opacity: 0.92`, desaturated. Active frame: full vibrancy.
- Hover: `bg-black/25` scrim plus 11px uppercase `OPEN PROJECT` / `عرض المشروع`. No pill.
- Side indexes are fixed, full height, `py-24`, with five rows on each side using `justify-between`.
- Inactive rows: `#CCCCCC`; active row: `#111111`. Clicking a row scrolls the filmstrip with Lenis.
- Mobile: single clean column with index + title below each image.

---

## 6. Project Detail

- Return cue: micro-text `← INDEX` / `← الأعمال` or `SCROLL UP TO INDEX`.
- Compact three-part header: 15–16px title + short synopsis; borderless ROLE / FORMAT / EPISODES / YEAR metadata; underlined `WATCH TRAILER ↗`.
- Hero frame: `78vw` max, dramatic 16:9 crop.
- Borderless mechanics and impact strip.
- Gallery: alternating wide single frames and 2-up pairs, 10px captions, no boxes.
- Minimap: frameless floating stack of `36px` thumbnails with `4px` gaps; a single 1px ink frame glides over the active image.
- Closing `NEXT PROJECT →` link. No footer.

---

## 7. Overlays

- Full-screen white glass: `rgba(255,255,255,0.92)` with 12px blur.
- About: short bio, borderless metrics, festival list, direct contact.
- Contact: inquiry types (`FORMAT LICENSING`, `CO-PRODUCTION`, `COMMISSIONS`), direct email, response note.
- Titles cap around 32px. No centred marketing slogans.
- Close is plain text; overlays close on `Escape`, trap scroll and restore focus.

---

## 8. Motion & Accessibility

- GSAP for the preloader and first-view entrance; Lenis for desktop scrolling.
- All motion respects `prefers-reduced-motion`.
- Focus outline: 1px ink at 3px offset.
- Logical properties throughout for LTR / RTL; directional arrows flip in Arabic.
- Arabic body copy uses additional leading and size to protect diacritics and dots.
