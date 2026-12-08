# ATHENA

**Ancient wisdom. Modern perspectives. Timeless stories.**

An independent digital journal — a dark, cinematic, classical-editorial
website built with React 19, TypeScript, Vite, GSAP and Lenis.

Live: <https://jivanwebsite-arch.github.io/athena/>

## Design direction

- **Palette** — Obsidian `#090909` · Charcoal `#151515` · Imperial Crimson
  `#9F1820` · Antique Gold `#D6B75A` · Marble Ivory `#D8D0C1` · Soft White
  `#F0EAE0` · Muted Grey `#858585`
- **Type** — Cinzel (classical display), Cormorant Garamond (editorial
  serif + reading), Space Grotesk (interface). All self-hosted via
  Fontsource.
- **Motion** — Lenis smooth scroll, GSAP + ScrollTrigger + SplitText:
  masked word/letter reveals, clip-path image reveals, mouse-parallax
  hero, infinite kinetic marquees, crimson/gold page-transition curtain,
  magnetic buttons, a custom gold cursor (desktop only). Everything is
  gated on `prefers-reduced-motion`.

## Structure

```
src/
├── content/
│   ├── site.ts          # navigation, categories, global copy
│   └── articles.ts      # ← all journal content lives here
├── pages/               # Home, Article, Stories, Categories, About
├── sections/            # homepage movements
├── components/          # Nav, Footer, Marquee, StoryCard, ArticleBody…
├── lib/                 # router (hash), motion helpers, gsap, lenis
└── styles/              # athena.css (system) + home/article/pages
public/img/athena/       # original generated editorial imagery
```

## Publishing a story

1. Open `src/content/articles.ts`.
2. Copy any article object; give it a unique `slug`.
3. Fill in title, category (a slug from `site.ts`), date, readingTime,
   cover image, excerpt, tags, author and `body` blocks
   (`p`, `h2`, `quote`, `image`).
4. Drop the cover into `public/img/athena/` and reference it as
   `img/athena/your-image.jpg`.
5. Mark one article `featured: true` to lead the homepage.

No backend, no build step beyond `npm run build` — content is type-safe
and validated by the compiler.

## Routes (hash-based, GitHub-Pages safe)

| Route                    | Page                              |
| ------------------------ | --------------------------------- |
| `#/`                     | Homepage                          |
| `#/stories`              | Full archive with category filter |
| `#/category/:slug`       | Filtered archive                  |
| `#/article/:slug`        | Article reading experience        |
| `#/categories`           | Category index                    |
| `#/about`                | About ATHENA                      |

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build
node scripts/smoke.mjs   # jsdom render + route smoke test (after build)
```

Deployment: push/merge to `main` — GitHub Actions builds and publishes
to GitHub Pages (`/.github/workflows/deploy.yml`). PRs only.

## Notes

- Imagery is original, generated for this project (no stock, no
  hotlinks).
- All interactions are real — there are no placeholder buttons.
  The journal ships with seven realistic sample stories that are meant
  to be replaced with your own writing.
