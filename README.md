# Ahmad Saeed — Bilingual Portfolio

A production-ready, statically exported portfolio for **Ahmad Saeed (أحمد سعيد)**, executive producer and format creator. Built with Next.js 15 (App Router), TypeScript, Tailwind CSS, GSAP and Lenis.

- Instant **English / Arabic** switching with full `LTR ↔ RTL` layout and persisted preference.
- Interactive 3-column filmstrip home, project case studies, minimap, scroll progress and trailer modal.
- Frosted About overlay, filterable filmography, opening preloader.
- Pure static export (`out/`) — deploys to PastaCloud, any static host, or runs fully offline on Windows.

---

## 1. Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, `output: "export"`) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3.4 + logical properties (`ms-`, `me-`, `start-`, `end-`) |
| Motion | GSAP + Lenis |
| Fonts | Inter, JetBrains Mono, IBM Plex Sans Arabic (self-hosted via `next/font`) |
| Images | Local files in `public/images/projects/` (`images.unoptimized`) |

---

## 2. Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production build

```bash
npm run build
```

The static bundle is written to `out/`. No server runtime is required.

---

## 3. Offline one-click preview (Windows)

Double-click **`start-offline.bat`**.

- Installs dependencies first if `node_modules` is missing (`npm install` needs internet once).
- Builds the site if `out/index.html` is missing.
- Starts a **zero-dependency** Node static server on `http://localhost:3456`.
- Opens the default browser automatically.

The server (`scripts/serve-offline.mjs`) uses only Node built-ins (`http`, `fs`, `path`), so the preview itself needs no internet. Press `Ctrl+C` in the window to stop it.

You can also run `npm run preview` after a build.

---

## 4. PastaCloud deployment

1. Push this repository to GitHub (private is fine).
2. In PastaCloud, create a new app and connect the repository.
3. Use these settings:

   | Setting | Value |
   | --- | --- |
   | Runtime / Type | **Static Site** (Node.js build step is enough) |
   | Build command | `npm run build` |
   | Output directory | `out` |
   | Node version | 20 or newer |
   | Environment variables | none |

4. Deploy. PastaCloud serves the contents of `out/` as static files. Because the build uses `trailingSlash: true`, deep links such as `/projects/alderee/` resolve cleanly to `projects/alderee/index.html`.

If PastaCloud asks for a start command, leave it empty or use `npx serve out`; the site is fully static.

### Docker image (PastaCloud Basic 256 MiB)

The repository includes a two-stage `Dockerfile`: `node:20-alpine` builds the static bundle (`out/`), then a lightweight zero-dependency Node server (`server/index.mjs`) serves `out/`, `/uploads/*`, `/api/gallery`, `/api/telemetry/*`, and `/admin/` on port 80.

```bash
docker build -t ahmad-saeed-portfolio .
docker run --rm -p 8080:80 \
  -e ADMIN_PASSWORD="change-me-strong-password" \
  -v $(pwd)/data:/data \
  ahmad-saeed-portfolio
```

Open `http://localhost:8080` for the site and `http://localhost:8080/admin/` for the admin panel.

- **Persistent volume**: mount a volume at **`/data`** in PastaCloud so analytics logs (`analytics.ndjson`), gallery ordering (`gallery.json`), and uploaded project photos (`uploads/`) persist across redeploys.
- **Environment variables**:
  - `ADMIN_PASSWORD` (recommended): admin login password. If omitted, `/admin/` prompts for a first-run password setup and stores an `scrypt` hash in `/data/config.json`.
  - `SESSION_SECRET` (optional): secret used for HMAC session cookies and daily visitor hashing. Auto-generated and persisted in `/data/config.json` if omitted.
  - `DATA_DIR` (optional): defaults to `/data` in Docker and `./data` locally.
- **Health probe**: `GET /health` returns `200 OK`.
- **Privacy**: `/admin/` is disallowed in `robots.txt` and tagged `X-Robots-Tag: noindex, nofollow`. Raw visitor IPs are never persisted.

---

## 5. Replacing the placeholder artwork

Every project currently ships with generated, text-free editorial SVG stills:

```
public/images/projects/<slug>/cover.svg
public/images/projects/<slug>/still-01.svg … still-05.svg
```

To use real photography, drop files into the same folder using these names:

- `cover.jpg` (preferred; also `.jpeg`, `.png`, `.webp`, `.avif`)
- `still-01.jpg` … `still-05.jpg`

Resolution is done at build time in `src/lib/media.ts`: a real JPG/PNG is used automatically when present, otherwise the SVG placeholder remains. Keep covers around **1600×1000** and stills around **1600×900**. The site is designed around text-free stills.

The social share card is `public/og.png` (1200×630). Replace it if the branding or tagline changes.

---

## 6. Editing content

| Content | File |
| --- | --- |
| Name, role, intro, all UI copy (EN/AR) | `src/data/site.ts` |
| Persian preview copy | `src/data/fa.ts` |
| Ten flagship projects (EN/AR) | `src/data/projects.ts` |
| Filmography table | `src/data/filmography.ts` |
| About bio, metrics, festivals | `src/data/site.ts` → `ui.about` |
| Contact email | `src/data/site.ts` → `site.email` |
| Colours, type scale, layout rules | `DESIGN_SYSTEM.md` |
| Design tokens | `src/app/globals.css` / `tailwind.config.ts` |

The contact email is a clean placeholder: **inquiries@ahmadsaeed.tv**. Change it once in `src/data/site.ts`.

Language preference is stored in `localStorage` under `as-lang`. The preloader replays on every full document load and browser refresh, and is suppressed during internal SPA navigation by an in-memory flag.

The temporary Persian review language is controlled by `ENABLE_PERSIAN_PREVIEW` in `src/data/site.ts`. Set it to `false` to remove `فارسی` from the switcher and fall back to English/Arabic. Persian metadata is intentionally isolated from the static `<head>`, sitemap, robots and social card.

---

## 7. Privacy / repository hygiene

The workspace contains private source presentations and spreadsheets. They are **never committed**:

- `.gitignore` excludes `*.pptx`, `*.xlsx`, `*.xls`, `*.docx`, `*.doc` and `source-docs/`.
- `.dockerignore` repeats those exclusions, so private files never enter the Docker build context.
- The public English/Arabic site uses the identity **Ahmad Saeed / أحمد سعيد**.
- The temporary Persian preview uses **احمد شفیعی / تهیه‌کننده و طراح فرمت** inside the FA UI only; static metadata, sitemap, robots and `og.png` stay in English/Arabic.
- No private email addresses, employer names, studio names or addresses appear in the code or metadata.

Do not remove those ignore rules. If you add other source material, place it in `source-docs/` (already ignored).

---

## 8. GitHub backup

If a future `git commit` reports an unknown author, set an identity for this repository once:

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
```

If the GitHub CLI (`gh`) is available and authenticated:

```bash
gh repo create ahmad-saeed-portfolio --private --source=. --remote=origin --push
```

If `gh` is not installed, install it, then run these three commands once:

```bash
gh auth login
gh repo create ahmad-saeed-portfolio --private --source=. --remote=origin
git push -u origin main
```

The repository already has an initial commit on the `main` branch.

---

## 9. Project structure

```
src/
  app/                  # routes: /, /filmography, /projects/[slug]
  components/           # shell, preloader, filmstrip, overlays, detail
  context/              # LanguageContext (EN/AR + dir)
  data/                 # site copy, projects, filmography, labels
  lib/                  # media resolution, lenis helpers, utils
public/
  og.png                # 1200×630 social share card
  images/projects/      # covers and stills per slug
scripts/
  generate-artwork.mjs  # regenerates placeholder SVGs
  serve-offline.mjs     # built-in-only static server
start-offline.bat
Dockerfile              # Node build stage + Nginx runtime
.dockerignore           # private source and build-output exclusions
nginx.conf              # static serving, /health, gzip, cache headers
DESIGN_SYSTEM.md
```
