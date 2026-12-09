# DESIGN SYSTEM — AHMAD SAEED (Executive Producer & Format Creator)

**Visual Reference:** Stark Editorial Minimalism & Interactive Filmstrip Gallery (inspired by `cathydolle.com`), re-engineered for a bilingual (**EN / AR**) TV & Documentary Executive Producer portfolio.

---

## 1. Core Aesthetic & Brand Philosophy
- **Tone:** Architectural, cinematic, authoritative, uncluttered.
- **Key Adaptation from Reference:** Instead of fashion-magazine micro-contrast, we use **Warm Editorial Paper (`#F4F3EF`)** and **Deep Ink (`#111111`)** so colorful TV/Reality stills feel curated and gallery-grade, while Arabic and English typography remain effortlessly legible for broadcast executives.
- **No Raw Persian Posters:** All project cards use clean, text-free 16:9 or 4:5 cinematic stills/loops. Inactive frames are slightly desaturated (`saturate(0.35)`) and snap to full color (`saturate(1)`) when centered/active.

---

## 2. Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F4F3EF` | Primary page background (warm editorial off-white) |
| `--bg-surface` | `#EAE8E1` | Subtle card/table hover surfaces, placeholders |
| `--bg-overlay` | `rgba(244, 243, 239, 0.88)` | Frosted glass `About` & `Contact` drawer (`backdrop-filter: blur(18px)`) |
| `--ink-primary` | `#111111` | Active titles, primary body text, active nav links |
| `--ink-secondary` | `#555555` | Metadata, roles, episode counts, subtitles |
| `--ink-muted` | `#9A9891` | Inactive index items in the 3-column list (higher contrast than `#ccc` for Arabic legibility) |
| `--border-hairline` | `rgba(17, 17, 17, 0.12)` | 1px dividers, filmography table rows |
| `--accent-cinema` | `#B83B28` | Micro-accent for active indicator dot / live status only |

---

## 3. Typography (Bilingual EN / AR)
Load via `next/font/google`:
- **English Display & UI:** `Inter` or `Plus Jakarta Sans` (Weights: 400, 500, 600)
- **English Index Numbers / Metadata:** `JetBrains Mono` (Weight: 400)
- **Arabic Display & UI:** `IBM Plex Sans Arabic` (Weights: 400, 500, 600) — clean, geometric, pairs seamlessly with Inter.

### Type Scale
| Element | English (`dir="ltr"`) | Arabic (`dir="rtl"`) |
| :--- | :--- | :--- |
| **Brand Wordmark** | `13px`, `600`, `tracking-[0.14em]`, `UPPERCASE` | `15px`, `600`, `tracking-normal` |
| **Nav Links** | `11px`, `500`, `tracking-[0.12em]`, `UPPERCASE` | `13px`, `500` |
| **Index List Items** | `12px`, `500`, `tracking-[0.06em]`, `UPPERCASE` | `14px`, `500`, `line-height: 1.6` |
| **Project Hero Title** | `clamp(28px, 4vw, 48px)`, `500`, `tracking-[-0.02em]` | `clamp(28px, 4vw, 48px)`, `600` |
| **Body / Logline** | `15px`, `400`, `line-height: 1.65`, `max-w-[60ch]` | `16px`, `400`, `line-height: 1.85`, `max-w-[60ch]` |
| **Metadata / Labels** | `11px`, `JetBrains Mono`, `UPPERCASE` | `12px`, `IBM Plex Sans Arabic` |

---

## 4. Layout Architecture & Key Interactions

### A. Global Persistent Frame (Fixed Edges)
- **Top-Left (EN) / Top-Right (AR):** `AHMAD SAEED` / `أحمد سعيد` (clicks back to Home).
- **Top-Center-Left:** View toggle `LIST | SLIDER` (on Home) or `← BACK TO INDEX` (on Project Detail).
- **Top-Right (EN) / Top-Left (AR):** `ABOUT` | `FILMOGRAPHY` | `EN / عربي` language switcher.
- **Bottom-Right (EN) / Bottom-Left (AR):** Fixed `CONTACT` trigger.
- **Bottom-Left (EN) / Bottom-Right (AR):** Scroll progress percentage (`0%` → `100%`) on Project Detail pages.

### B. Opening Preloader (00:00 – 00:02)
- Centered horizontal strip of 10 tiny grayscale project thumbnails (`16px × 20px`) that smoothly expand via GSAP into the vertical center filmstrip column. Total duration: **≤ 1.1 seconds** (skippable on click/scroll).

### C. Home Page — 3-Column Interactive Filmstrip (00:03 – 00:12)
- **Left Column (`25%` width, sticky):** Projects `01/` to `05/` — **Reality Formats & Scripted Drama** (`Alderee`, `Ziyafet`, `Mr. Judge`, `Our Home`, `Let's Build`).
- **Center Column (`42%` width, scrollable with Lenis):** Vertical continuous stack of project cover frames (`aspect-[4/3]` or `aspect-[16/10]`, `gap: 0` or `4px`).
  - As the user scrolls, the frame intersecting the viewport center becomes **Active**: full color, subtle scale `1.0`, and its corresponding title in the left/right column highlights in `--ink-primary` while others dim to `--ink-muted`.
  - Hovering over the center frame shows a minimal custom cursor pill: `OPEN PROJECT` / `عرض المشروع`.
  - Clicking any title in the side columns smoothly scrolls the center filmstrip to that project; clicking the active frame navigates to `/projects/[slug]`.
- **Right Column (`25%` width, sticky):** Projects `06/` to `10/` — **International Documentaries & Formats** (`Bad Safar`, `Karsaz`, `Bride of the Flood`, `Maher`, `No-Return Flight`).
- **Mobile (`< 1024px`):** Collapses cleanly to a single-column vertical editorial feed with index number + title below each frame.

### D. Project Case Study Page (00:13 – 00:18)
- **Top Metadata Bar:** Project Title, Role (`Executive Producer` / `Format Creator`), Format Specs (`Episodes`, `Duration`, `Genre`, `Year`, `Broadcast / Status`), and `WATCH TRAILER` button (opens clean video modal).
- **Main Content Column (`78%` width):**
  1. Hero 16:9 still / trailer preview.
  2. Concise **Logline** + **Format Mechanics / Impact** (e.g., `800K+ Avg. Views per Episode` for *Mr. Judge*).
  3. Vertical editorial gallery of production stills (full-bleed and 2-column paired frames).
  4. Bottom prompt: `NEXT PROJECT →`.
- **Sticky Right Thumbnail Minimap (`12%` width, fixed right on LTR / left on RTL):** Vertical stack of tiny thumbnails of the page's gallery images with an active viewport indicator frame, allowing instant jump-scrolling.
- **Bottom scroll percentage (`0%`–`100%`)** anchored to the inline-start bottom corner.

### E. Frosted `ABOUT` Overlay (00:18 – 00:21)
- Clicking `ABOUT` reveals a full-screen frosted glass overlay (`--bg-overlay`) over the current page without losing scroll position.
- Contains:
  1. Short Producer Bio (Architectural background + storytelling philosophy).
  2. **4 Key Metrics Row:** `10+ Years` | `200+ Broadcast Hours` | `800K+ Avg. Digital Views` | `Intl. Festival Selections`.
  3. **Festivals & Recognition:** Monochrome text/laurel list (*Visions du Réel*, *Ischia Film Festival*, *LOFF London*, *Écrans des Mondes Paris*).
  4. Direct Business Contact & Co-Production Inquiry CTA.

### F. `FILMOGRAPHY` Index Page (Replaces `PLAYGROUND`)
- Clean, filterable minimalist table (`ALL` / `REALITY FORMATS` / `DRAMA` / `DOCUMENTARIES`) listing curated works with Year (Gregorian), Title, Role, Format, Episodes, and Festival/Broadcast Notes.

---

## 5. Implementation Notes
- RTL/LTR uses logical utilities only (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-s`, `border-e`, `text-start`, `text-end`).
- Language switching is instant and client-side, persisted in `localStorage` under `as-lang`; `dir` and `lang` update on `<html>`.
- Motion: GSAP for the preloader, filmstrip entrance and slider transitions; Lenis for inertial scrolling. All motion respects `prefers-reduced-motion`.
- Focus states are always visible (1px ink outline with 3px offset). Overlays close on `Escape`, trap scroll, and restore focus.
