# Athena — Personal Portfolio

A cinematic, luxury-editorial personal portfolio built as an award-calibre
digital experience. Deep black canvas, champagne-gold accents, oversized
Cormorant Garamond typography, and choreographed GSAP motion over Lenis
smooth scrolling.

**Stack:** React 19 · TypeScript · Vite · GSAP (ScrollTrigger + SplitText) ·
Lenis · custom WebGL shader (no 3D framework) · Lucide icons ·
self-hosted variable fonts.

---

## Getting started

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build → dist/
npm run preview    # serve the production build locally
```

## Editing your content

Everything personal lives in a single file:

```
src/content/site.ts
```

| What | Where |
| --- | --- |
| Name, role, statement, email, socials | `site` |
| Navigation items | `nav` |
| About copy, image, statistics | `about` |
| Expertise rows | `expertise` |
| Projects + full case studies | `projects` |
| Work history & awards | `experience`, `awards` |
| Contact headline & invitation | `contact` |

Images live in `public/img/`. Reference them with a relative path
(`img/portrait.jpg`). Drop in your own photos at the same filenames — or
update the paths in `site.ts`.

- `site.resumeUrl` — set to e.g. `'/resume.pdf'` to enable a résumé link.
- `project.url` — set to a live URL to show a “Visit site” button; leave
  `null` and the button is hidden (no dead links).

## Deployment — GitHub Pages (free)

The build uses a **relative Vite base** (`base: './'`), so it works at any
path — including `https://<user>.github.io/athena/`.

1. Push this repository to GitHub.
2. In the repo: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**.
3. Push to `main` (or run the *Deploy to GitHub Pages* workflow manually
   from the **Actions** tab).

The workflow (`.github/workflows/deploy.yml`) installs dependencies, runs
`npm run build` and publishes `dist/` with the official Pages actions.

> Prefer Vercel/Netlify? `npm run build` outputs a standard static `dist/`
> folder — import the repo and use the Vite preset; no config needed.

## Design system

| Token | Value |
| --- | --- |
| Background | `#0a0a0a` ink · `#131313` charcoal |
| Text | `#e8e4dc` bone · `#a8a297` dim |
| Accent | `#c9a96a` champagne gold |
| Display type | Cormorant Garamond Variable |
| Interface type | Inter Variable |

Design tokens live at the top of `src/styles/global.css`.

## Architecture notes

- **Single animation engine** — GSAP owns every transition (entrances,
  scroll choreography, menu, overlays). Lenis handles smooth scroll and is
  synced to GSAP's ticker. CSS is only used for hover states and the
  ambient grain/pulse loops.
- **Reduced motion** — `prefers-reduced-motion` disables smooth scroll,
  the custom cursor, WebGL, marquees and all GSAP timelines; content
  renders in its final state.
- **Performance** — below-fold images are lazy, transforms/opacity only,
  DPR-capped WebGL, GSAP contexts auto-clean on unmount, ScrollTriggers
  killed with their components.
- **Accessibility** — skip link, semantic landmarks, focus traps in
  overlays, Escape to close, visible focus rings, `inert` background
  while dialogs are open.

## Project structure

```
src/
├── App.tsx                 # composition + overlay state
├── content/site.ts         # ← all editable content
├── lib/                    # gsap, lenis, time helpers
├── hooks/                  # section tracking
├── styles/                 # global · chrome · sections · case-study
└── components/
    ├── Preloader · Cursor · Grain · Nav · MenuOverlay · Magnetic
    ├── CaseStudy · WebGLPortrait · Footer
    └── sections/           # Hero · About · Marquee · Expertise
                            # Work · Experience · Contact
```
