# Askane — Recréation (exercice de reconstruction)

Reconstruction front-end fidèle de [askane.agency](https://www.askane.agency/) :
structure, copy française originale, sections, interactions (lentille projets,
brief interactif, calendrier de réservation, formulaire validé) et animations
GSAP — le tout dans une palette crème/encre avec dégradé orange→rose.

**Stack :** React 19 · TypeScript · Vite · GSAP (ScrollTrigger) · Lenis ·
fonts self-hosted (Inter Tight + Inter) — le setup existant a été conservé.

> Les visuels (statue, logos clients, vignettes projets, illustrations) sont
> chargés depuis le CDN public de la référence. Si un média devenait
> indisponible, le remplacer dans `/public` et mettre à jour
> `src/content/askane.ts`.

---

## Getting started

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build → dist/
npm run preview    # serve the production build locally
node scripts/smoke.mjs   # jsdom smoke test on dist/
```

## Editing content

All copy, services, projects, testimonials and media URLs live in a single file:

```
src/content/askane.ts
```

## Sections

Nav fixe · Hero plein écran (buste IA + double CTA) · Logos clients ·
Statement · Projets (liste + lentille couleur au survol) · Offres (7 services +
brief interactif avec total) · Méthode (3 étapes) · Scores Lighthouse (anneaux
animés) · Équipe / retours illimités · Témoignages · Contact (calendrier +
créneaux + formulaire) · Parrainage10% · Footer.

## Interactions à valeur réelle

- **Brief** : ajout/retrait de services, total `€ HT` mis à jour, récap dans la
  réservation et le brief.
- **Calendrier** : mois réels, jours passés désactivés, créneaux, confirmation.
  **Simulation front uniquement** — aucune donnée n'est envoyée (aucun backend).
- **Formulaire** : validation côté navigateur + messages de succès/erreur.

## Déploiement

GitHub Pages via Actions (`.github/workflows/deploy.yml`) : push sur `main` →
build → deploy. Aucune dépendance serveur, aucun API payante.

## Accessibilité / perf

`prefers-reduced-motion` respecté (révélations, lentille, compteurs), sémantique
section/h1, focus visibles, images `loading="lazy"`, animations transform/opacity.
