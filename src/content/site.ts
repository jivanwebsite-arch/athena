/**
 * ATHENA — site-wide configuration.
 * Edit this file to change navigation, categories and global copy.
 */

export interface Category {
  slug: string
  name: string
  description: string
  /** Hover-preview image (cursor follower on the category rows). */
  image: string
}

export const site = {
  name: 'ATHENA',
  tagline: 'Ancient wisdom. Modern perspectives. Timeless stories.',
  heroLine1: 'WISDOM IS ETERNAL.',
  heroLine2: 'WORDS ARE IMMORTAL.',
  heroStatement:
    'An independent space for stories, ideas, reflections, and perspectives beyond the ordinary.',
  heroCtaFeatured: 'Read the featured story',
  heroCtaBrowse: 'Browse stories',
  motto: 'Memento vivere — remember to live.',
  motto2: 'Sapere aude — dare to know.',
  copyright: '© 2026 ATHENA. An independent journal.',
}

/** Pinned horizontal interlude — classical tenets. */
export const tenets = [
  {
    latin: 'MEMENTO VIVERE',
    en: 'Remember to live.',
    note: 'Written against the scroll of the feed — for readers who underline, argue in the margins, and come back.',
    image: 'img/athena/cover-stories.jpg',
    alt: 'Carved marble drapery in raking light',
  },
  {
    latin: 'SAPERE AUDE',
    en: 'Dare to know.',
    note: 'Curiosity is a discipline. We publish the question before it has finished becoming an answer.',
    image: 'img/athena/cover-ideas.jpg',
    alt: 'A bronze owl rim-lit in gold against black',
  },
  {
    latin: 'TEMPUS FUGIT',
    en: 'Time flies — write it down.',
    note: 'Every essay is a bottle thrown against the weather of forgetting.',
    image: 'img/athena/featured.jpg',
    alt: 'A manuscript and brass compass on black marble',
  },
]

export const nav = [
  { label: 'HOME', to: '/' },
  { label: 'STORIES', to: '/stories' },
  { label: 'CATEGORIES', to: '/categories' },
  { label: 'ABOUT', to: '/about' },
]

export const categories: Category[] = [
  {
    slug: 'reflections',
    name: 'REFLECTIONS',
    description:
      'Quiet essays on attention, memory, and the inner weather of an examined life.',
    image: 'img/athena/cover-reflections.jpg',
  },
  {
    slug: 'culture',
    name: 'CULTURE',
    description:
      'Theatre, ritual, art and the stories civilisations tell about themselves.',
    image: 'img/athena/cover-culture.jpg',
  },
  {
    slug: 'perspectives',
    name: 'PERSPECTIVES',
    description:
      'Arguments and observations that tilt the world a few degrees off centre.',
    image: 'img/athena/cover-perspectives.jpg',
  },
  {
    slug: 'personal-stories',
    name: 'PERSONAL STORIES',
    description:
      'True accounts of ordinary days — the ones that quietly make a life.',
    image: 'img/athena/cover-stories.jpg',
  },
  {
    slug: 'creative-writing',
    name: 'CREATIVE WRITING',
    description:
      'Fiction, fragments and experiments in language, shaped by hand.',
    image: 'img/athena/cover-creative.jpg',
  },
  {
    slug: 'ideas-thoughts',
    name: 'IDEAS & THOUGHTS',
    description:
      'Loose threads of inquiry: philosophy, curiosity, and the life of the mind.',
    image: 'img/athena/cover-ideas.jpg',
  },
]

/** Kinetic marquee phrases — classical Latin meets modern imperatives. */
export const marquee = {
  row1: [
    'MEMENTO VIVERE',
    'SAPERE AUDE',
    'THINK DEEPLY',
    'WRITE FREELY',
    'QUESTION EVERYTHING',
  ],
  row2: [
    'ATHENA',
    'WISDOM',
    'KNOWLEDGE',
    'STORIES',
    'CULTURE',
    'PERSPECTIVES',
    'THINK',
    'QUESTION',
    'CREATE',
  ],
}

export function categoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug)
}

export function categoryName(slug: string): string {
  return categoryBySlug(slug)?.name ?? slug.toUpperCase()
}
