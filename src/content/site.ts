/**
 * ATHENA — site-wide configuration.
 * Edit this file to change navigation, categories and global copy.
 */

export interface Category {
  slug: string
  name: string
  description: string
}

export const site = {
  name: 'ATHENA',
  tagline: 'Ancient wisdom. Modern perspectives. Timeless stories.',
  heroLine1: 'WISDOM IS ETERNAL.',
  heroLine2: 'WORDS ARE IMMORTAL.',
  heroStatement:
    'An independent space for stories, ideas, reflections, and perspectives beyond the ordinary.',
  motto: 'Memento vivere — remember to live.',
  motto2: 'Sapere aude — dare to know.',
  copyright: '© 2026 ATHENA. An independent journal.',
}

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
  },
  {
    slug: 'culture',
    name: 'CULTURE',
    description:
      'Theatre, ritual, art and the stories civilisations tell about themselves.',
  },
  {
    slug: 'perspectives',
    name: 'PERSPECTIVES',
    description:
      'Arguments and observations that tilt the world a few degrees off centre.',
  },
  {
    slug: 'personal-stories',
    name: 'PERSONAL STORIES',
    description:
      'True accounts of ordinary days — the ones that quietly make a life.',
  },
  {
    slug: 'creative-writing',
    name: 'CREATIVE WRITING',
    description:
      'Fiction, fragments and experiments in language, shaped by hand.',
  },
  {
    slug: 'ideas-thoughts',
    name: 'IDEAS & THOUGHTS',
    description:
      'Loose threads of inquiry: philosophy, curiosity, and the life of the mind.',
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
