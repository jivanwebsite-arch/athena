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

## The Editorial Desk (admin panel & dashboard)

Open **`#/admin`** (footer → *Editorial Desk*). A no-backend publishing
studio for this static site:

- **Dashboard** — story/topic/word counts, recent stories, local drafts,
  GitHub connection state, latest deploy status.
- **Stories** — list, edit, and remove posts (each change ships as a PR).
- **New story / editor** — title, auto-slug, topic, date, tags, excerpt,
  cover upload, block body (paragraph / heading / quote / image),
  live preview, local autosaved drafts, validation.
- **Settings** — GitHub connection: owner, repository, branch, and a
  fine-grained personal access token (Permissions: *Contents* read/write,
  *Pull requests* read/write, *Actions* read). The token is stored only
  in the browser's `localStorage` and sent only to `api.github.com`.

**Publish flow:** branch → commit `public/img/athena/uploads/*` →
rewrite `src/content/posts.json` → open PR → *Merge & go live* → GitHub
Actions deploys (~30 s). Without a token, **Export posts.json** downloads
the file for a manual commit.

Story data lives in `src/content/posts.json`; types and helpers stay in
`src/content/articles.ts`.

### Publishing by hand (no desk)

1. Edit `src/content/posts.json` (or use the desk's Export).
2. Add the cover to `public/img/athena/` → reference as
   `img/athena/your-image.jpg`.
3. Blocks: `{ type: 'p' | 'h2' | 'quote', text }` or
   `{ type: 'image', src, alt, caption? }`.
4. Mark one story `"featured": true` to lead the homepage.

## Routes (hash-based, GitHub-Pages safe)

| Route                    | Page                              |
| ------------------------ | --------------------------------- |
| `#/`                     | Homepage                          |
| `#/stories`              | Full archive with category filter |
| `#/category/:slug`       | Filtered archive                  |
| `#/article/:slug`        | Article reading experience        |
| `#/categories`           | Category index                    |
| `#/about`                | About ATHENA                      |
| `#/admin`                | Editorial Desk — dashboard        |
| `#/admin/posts`          | Editorial Desk — manage stories   |
| `#/admin/new`            | Editorial Desk — write a story    |
| `#/admin/edit/:slug`     | Editorial Desk — edit a story     |
| `#/admin/settings`       | Editorial Desk — GitHub connection |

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
