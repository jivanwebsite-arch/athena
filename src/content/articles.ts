/**
 * ATHENA — article content architecture.
 *
 * ┌─ HOW TO PUBLISH A NEW STORY ─────────────────────────────────────┐
 * 1. Copy any object in `articles` below.                            │
 * 2. Give it a unique `slug` (used in the URL: #/article/your-slug). │
 * 3. Fill in title, category (a slug from site.ts), date,            │
 *    readingTime, cover image, excerpt, tags, author, body.          │
 * 4. Drop the cover image in public/img/athena/ and reference it     │
 *    relatively: 'img/athena/your-image.jpg'.                        │
 * 5. Set featured: true on the one story that should lead the home.  │
 * The body is an array of blocks:                                    │
 *   { type: 'p', text }        paragraph                              │
 *   { type: 'h2', text }       subheading                             │
 *   { type: 'quote', text }    pull quote                             │
 *   { type: 'image', src, alt, caption? }    inline figure            │
 * └──────────────────────────────────────────────────────────────────┘
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string }

export interface Author {
  name: string
  role: string
  bio: string
}

export interface Article {
  slug: string
  title: string
  category: string
  date: string // ISO
  displayDate: string
  readingTime: string
  cover: string
  coverAlt: string
  excerpt: string
  tags: string[]
  featured?: boolean
  author: Author
  body: Block[]
}

const editors: Author = {
  name: 'The Editors',
  role: 'ATHENA Journal',
  bio: 'The editorial desk of ATHENA — writers, readers, and keepers of the owl’s night shift.',
}

export const articles: Article[] = [
  {
    slug: 'the-library-at-the-end-of-sleep',
    title: 'The Library at the End of Sleep',
    category: 'perspectives',
    date: '2026-11-28',
    displayDate: '28 November 2026',
    readingTime: '8 min read',
    cover: 'img/athena/featured.jpg',
    coverAlt:
      'An open manuscript, a marble relief and a brass compass on black marble, lit from the left',
    excerpt:
      'On the threshold between waking and dreaming, thought changes temperature. An essay about night reading, unfinished pages, and the ideas that only arrive after midnight.',
    tags: ['attention', 'night', 'reading'],
    featured: true,
    author: editors,
    body: [
      {
        type: 'p',
        text: 'There is an hour — it differs by season and by temperament — when the house finally exales. The refrigerator settles, the street empties, and the page in front of you stops being a page and becomes a room you can walk into. I have come to think of this hour as a library: not a building, but a permission.',
      },
      {
        type: 'p',
        text: 'The ancient Greeks had a word for the edge of things. They stood at the borders of their maps and wrote here be dragons, but the truer inscription was simpler: beyond this point, thinking changes. Sleep is such a border. So is dawn. So is the third re-reading of a paragraph you have never actually understood.',
      },
      { type: 'h2', text: 'Ideas have a body temperature' },
      {
        type: 'p',
        text: 'Ideas that arrive at noon are efficient, social, well-dressed. They arrive wearing citations. Ideas that arrive after midnight are different creatures: half-formed, slightly dangerous, warm to the touch. They do not survive contact with a calendar. If you do not write them down immediately, they dissolve like salt in water — and you are left with only the faint suggestion of a taste.',
      },
      {
        type: 'quote',
        text: 'Wisdom is not the accumulation of answers. It is the patience to remain in the question long enough for it to change you.',
      },
      {
        type: 'p',
        text: 'This journal exists for those hours. ATHENA takes her name from the goddess who sprang into the world already armed — but her first act, according to the poets, was not to fight. It was to invent the olive tree, to argue her case, to choose counsel over force. Strategy is a kind of listening. So is editing.',
      },
      {
        type: 'image',
        src: 'img/athena/cover-reflections.jpg',
        alt: 'Close-up of a marble statue’s eyes emerging from darkness',
        caption: 'The gaze that outlives its sculptor — National Museum, imagined at midnight.',
      },
      { type: 'h2', text: 'The discipline of the unfinished' },
      {
        type: 'p',
        text: 'A library is the only institution we have that honours the unfinished. Drafts, marginalia, the sentence struck through at three in the morning — all of it is kept. The finished book gets the cover; the unfinished one gets the truth. Most of what I believe, I believe provisionally, in pencil.',
      },
      {
        type: 'p',
        text: 'So this is an invitation to read slowly, to disagree in the margins, to keep the lamp on a little longer than practical. The library at the end of sleep does not close. It only dims its lights for those who stop walking.',
      },
    ],
  },
  {
    slug: 'marble-has-a-memory',
    title: 'Marble Has a Memory',
    category: 'reflections',
    date: '2026-11-14',
    displayDate: '14 November 2026',
    readingTime: '6 min read',
    cover: 'img/athena/cover-reflections.jpg',
    coverAlt:
      'Extreme close-up of marble statue eyes lit from the right, half in shadow',
    excerpt:
      'Every surface that has been touched for two thousand years remembers. A reflection on patina, patience, and what endures of the people who made things by hand.',
    tags: ['craft', 'time', 'material'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'Run your palm across the railing of an old museum and you are shaking hands with everyone who held it before you. The stone has been polished not by the mason’s chisel alone, but by ten million small permissions — the friction of ordinary contact, layer upon layer, until the surface glows like something alive.',
      },
      {
        type: 'p',
        text: 'We are told that marble is cold. It is not. It holds the temperature of the room, and the room holds the temperature of the people in it. What we call patina is simply memory made visible: the slow negotiation between an object and the world that keeps using it.',
      },
      { type: 'h2', text: 'The patience of materials' },
      {
        type: 'p',
        text: 'Contemporary life is impatient with surfaces. We want them sealed, identical, replaceable. But the things we love most are the ones allowed to age in public — the wooden desk that records every deadline, the coat that has learned the shape of a particular winter.',
      },
      {
        type: 'quote',
        text: 'To make something by hand is to accept that it will outlast your reasons for making it.',
      },
      {
        type: 'p',
        text: 'The sculptor knows this better than anyone. A block of marble contains a figure that has always been there; the work is subtraction, patience, and the courage to remove what is false. Perhaps that is a useful definition of a life as well. Perhaps it is a useful definition of an essay.',
      },
      {
        type: 'p',
        text: 'Marble remembers. The question it asks of us is simple: what will your surfaces record — haste, or attention?',
      },
    ],
  },
  {
    slug: 'the-stage-remembers',
    title: 'The Stage Remembers',
    category: 'culture',
    date: '2026-10-30',
    displayDate: '30 October 2026',
    readingTime: '7 min read',
    cover: 'img/athena/cover-culture.jpg',
    coverAlt:
      'A deep crimson theatre curtain between weathered marble pilasters in near darkness',
    excerpt:
      'Theatre is the only art form that dies every night and is reborn the next. On ritual, applause, and why civilisations keep building stages.',
    tags: ['theatre', 'ritual', 'performance'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'The curtain falls and for a moment the theatre holds its breath — that black second before the applause, when the spell is neither broken nor sustained. Then the room exhales, and the actors become people again, bowing in the wreckage of the illusion they just survived.',
      },
      { type: 'h2', text: 'Ritual with the lights off' },
      {
        type: 'p',
        text: 'Every civilisation we know has built a place where the community agrees to pretend together. The masked chorus, the imperial pageant, the vaudeville stage, the cinema, the lit rectangle in your palm — the technology changes; the contract does not. We gather, we suspend disbelief, and we agree that tonight matters.',
      },
      {
        type: 'quote',
        text: 'Culture is what a people chooses to repeat until it becomes true.',
      },
      {
        type: 'p',
        text: 'The crimson curtain is a strange artefact. It is pure convention — no law of nature requires a fabric to divide the real from the represented — and yet we feel its weight in the chest. That is the power of agreed-upon symbols. A wreath, a flag, a red thread across a proscenium: meaning is a collective hallucination we keep refreshing.',
      },
      {
        type: 'image',
        src: 'img/athena/cover-perspectives.jpg',
        alt: 'Ancient stone arches seen from below at night',
        caption: 'Architecture is theatre with nowhere to hide — the stage of stone.',
      },
      {
        type: 'p',
        text: 'Why do we keep building stages? Because a society without a stage has no safe place to argue with itself. The drama lets us rehearse conflict, grief, and desire at a distance — and applause is the sound of a crowd recognising its own weather. The stage remembers every audience it has ever held. We should be careful what we applaud into being.',
      },
    ],
  },
  {
    slug: 'a-handful-of-ordinary-days',
    title: 'A Handful of Ordinary Days',
    category: 'personal-stories',
    date: '2026-10-12',
    displayDate: '12 October 2026',
    readingTime: '5 min read',
    cover: 'img/athena/cover-stories.jpg',
    coverAlt: 'Close crop of carved marble drapery in raking light',
    excerpt:
      'My grandmother folded linen like it was a form of prayer. A personal story about the quiet craft of daily life, and the drapery of ordinary days.',
    tags: ['family', 'memory', 'daily life'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'My grandmother folded linen the way other people play instruments — with rhythm, with certainty, with the understanding that the skill would be needed again tomorrow. She could make a sheet stand up in the cupboard like architecture.',
      },
      {
        type: 'p',
        text: 'I did not understand, at nine years old, that I was watching an art. Art, in those days, happened in museums: cold rooms, rope barriers, marble people who had clearly never folded anything. The idea that mastery might live in a kitchen on a Tuesday afternoon did not occur to me until much later.',
      },
      { type: 'h2', text: 'The museum of the everyday' },
      {
        type: 'p',
        text: 'The sculptors of antiquity spent lifetimes carving drapery — the fall of cloth over a knee, the twist of fabric at the waist — because they knew what my grandmother knew: that the ordinary is only ordinary until you look at it properly. A fold is a decision. A hem is a philosophy.',
      },
      {
        type: 'quote',
        text: 'A life is mostly Tuesdays. Build them well.',
      },
      {
        type: 'p',
        text: 'She died in a March that arrived too quickly. Afterward, I found her linen cupboard untouched, every sheet a small monument. I have kept one of them. It still smells faintly of soap and iron, and every time I unfold it, the room I am in becomes briefly, completely hers.',
      },
      {
        type: 'p',
        text: 'This is my argument for personal stories: not that the famous deserve more pages, but that the ordinary deserve better looking. Somewhere, right now, someone is folding a sheet as if it mattered. It does.',
      },
    ],
  },
  {
    slug: 'verbs-for-the-unfinished',
    title: 'Verbs for the Unfinished',
    category: 'creative-writing',
    date: '2026-09-26',
    displayDate: '26 September 2026',
    readingTime: '9 min read',
    cover: 'img/athena/cover-creative.jpg',
    coverAlt: 'A quill, inkwell and parchment scroll on dark stone, lit from the right',
    excerpt:
      'A fragment of fiction: the last scribe in a city of machines is asked to write a word that has never been written down.',
    tags: ['fiction', 'language', 'craft'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'The machines had learned every alphabet by spring. By summer they could compose sonnets in nine languages, each one technically perfect and faintly hungry. By autumn the city had declared writing a solved problem, and the scribes were dismissed with gratitude and small envelopes.',
      },
      {
        type: 'p',
        text: 'Elian kept his shop anyway. It stood between a shuttered cobbler and a tree that had grown through the pavement, and in its window he kept one sheet of paper under glass, blank, with a card beside it: STILL LISTENING.',
      },
      { type: 'h2', text: 'The commission' },
      {
        type: 'p',
        text: 'The woman who entered on the first cold Thursday wore a coat the colour of wet slate. She did not greet him. She placed a coin on the counter — old, heavier than it should have been — and said: “Write a word that has not been written.”',
      },
      {
        type: 'quote',
        text: 'Every language contains a verb that has not yet been conjugated by the living.',
      },
      {
        type: 'p',
        text: 'Elian almost laughed. He had heard the request before, usually from poets, usually at midnight. But the coin was real, and the woman’s hands were steady, and outside the tree tapped the glass the way it sometimes did when the wind remembered the sea.',
      },
      {
        type: 'image',
        src: 'img/athena/cover-ideas.jpg',
        alt: 'A bronze owl sculpture rim-lit against black',
        caption: 'The owl keeps the night shift — some words only arrive after dark.',
      },
      { type: 'h2', text: 'The word' },
      {
        type: 'p',
        text: 'He worked for three days. He crossed out the clever words first — the ones that performed. Then the tender ones, which were worse. On the third night he understood that the word could not be invented; it could only be remembered. He wrote the sound his grandmother made when the bread came out of the oven, the small noise of a thing arriving exactly on time.',
      },
      {
        type: 'p',
        text: 'The woman read it, nodded once, and left the coin. The machines, when they analysed the mark, could parse the glyphs but not the warmth in them. They filed it under: unfinished. Elian filed it under: done. Both, it turns out, were correct — and that is the whole story of language, and perhaps of everything else we bother to write down.',
      },
    ],
  },
  {
    slug: 'the-architecture-of-doubt',
    title: 'The Architecture of Doubt',
    category: 'perspectives',
    date: '2026-09-08',
    displayDate: '8 September 2026',
    readingTime: '6 min read',
    cover: 'img/athena/cover-perspectives.jpg',
    coverAlt: 'Ancient stone arches from below at night, geometric and monumental',
    excerpt:
      'Certainty is a monument; doubt is an arch — open, load-bearing, made of gaps. An argument for keeping your beliefs structurally honest.',
    tags: ['doubt', 'belief', 'thinking'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'Architects know the secret that ideologues refuse: a structure built only of solid mass is also a structure that cannot breathe. The arch works because of what is missing — the void carries the load as surely as the stone.',
      },
      { type: 'h2', text: 'The load-bearing gap' },
      {
        type: 'p',
        text: 'We have made a moral theatre of certainty. To waver is to be weak; to revise is to be a traitor to one’s own opinions. But the examined life is a renovation project. You are allowed to knock through a wall you built in your twenties.',
      },
      {
        type: 'quote',
        text: 'Hold your beliefs the way the Greeks held their gods — closely, but with an eye on the exits.',
      },
      {
        type: 'p',
        text: 'Doubt, properly built, is not paralysis. It is span. It is the curved interval that lets a road pass beneath a hill. The people I trust most are not those who never change their minds; they are those who can show you the scaffolding — the reading, the argument, the night that changed the conclusion.',
      },
      {
        type: 'p',
        text: 'Athena, in the old stories, was the strategist: the one who saw the whole board. Strategy requires the freedom to move a piece you had sworn was permanent. Dare to know — sapere aude — means, among other things, daring to un-know.',
      },
      {
        type: 'p',
        text: 'Build your convictions, then. But build them with arches: open at the top, honest about the gaps, strong precisely because they admit where the light gets in.',
      },
    ],
  },
  {
    slug: 'an-owl-for-the-night-shift',
    title: 'An Owl for the Night Shift',
    category: 'ideas-thoughts',
    date: '2026-08-21',
    displayDate: '21 August 2026',
    readingTime: '4 min read',
    cover: 'img/athena/cover-ideas.jpg',
    coverAlt: 'A small bronze owl sculpture rim-lit in gold against black',
    excerpt:
      'The owl of Athena sees in the dark — a short note on curiosity, night thinking, and why the best questions arrive on shift work.',
    tags: ['curiosity', 'night', 'philosophy'],
    author: editors,
    body: [
      {
        type: 'p',
        text: 'The owl of Athena was not a decorative pet. It was an instrument: a creature that could hunt in the dark while other birds slept. Its gift was not daydreaming but vision under poor conditions — which is, when you think about it, the exact job description of a thinking life.',
      },
      { type: 'h2', text: 'Curiosity is a night profession' },
      {
        type: 'p',
        text: 'Daylight questions are social. They arrive already dressed for company, approved by the group. The questions that matter tend to come on the night shift: alone, unglamorous, slightly illegal in their premises. Keep an owl for them.',
      },
      {
        type: 'quote',
        text: 'Sapere aude — dare to know. Especially when knowing will cost you a comfortable sleep.',
      },
      {
        type: 'p',
        text: 'A journal is a rota for that shift. It says: someone is awake with the question. Someone is keeping the lamp on. Whatever your hour of doubt, there is a page waiting for it — and, with any luck, a stranger on the other side of it, reading exactly what you needed to write.',
      },
      {
        type: 'p',
        text: 'Memento vivere. Remember to live — and living, it turns out, mostly means staying curious past the point of convenience.',
      },
    ],
  },
]

/* ---------- helpers ---------- */

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug)
}

export function featuredArticle(): Article {
  return articles.find((a) => a.featured) ?? articles[0]
}

export function latestArticles(limit?: number): Article[] {
  const rest = articles.filter((a) => !a.featured)
  return limit ? rest.slice(0, limit) : rest
}

export function articlesByCategory(slug: string): Article[] {
  return articles.filter((a) => a.category === slug)
}

export function categoryCount(slug: string): number {
  return articlesByCategory(slug).length
}

export function relatedArticles(article: Article, limit = 3): Article[] {
  const same = articles.filter(
    (a) => a.category === article.category && a.slug !== article.slug,
  )
  const others = articles.filter(
    (a) => a.category !== article.category && a.slug !== article.slug,
  )
  return [...same, ...others].slice(0, limit)
}

export function adjacentArticles(slug: string): {
  prev?: Article
  next?: Article
} {
  const i = articles.findIndex((a) => a.slug === slug)
  return {
    prev: i > 0 ? articles[i - 1] : undefined,
    next: i >= 0 && i < articles.length - 1 ? articles[i + 1] : undefined,
  }
}
