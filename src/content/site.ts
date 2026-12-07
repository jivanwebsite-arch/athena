/* ============================================================================
   CONTENT — everything personal lives here.
   Replace names, copy, links and images below; the design adapts around it.
   Image paths are relative to /public (e.g. public/img/portrait.jpg → "img/portrait.jpg").
   ========================================================================== */

export interface SocialLink {
  label: string
  href: string
}

export interface NavItem {
  id: string
  label: string
  index: string
}

export interface ExpertiseItem {
  index: string
  title: string
  description: string
  tags: string[]
}

export interface CaseStudySection {
  heading: string
  body: string[]
}

export interface Project {
  id: string
  index: string
  title: string
  subtitle: string
  year: string
  role: string
  client: string
  stack: string[]
  description: string
  image: string
  imageAlt: string
  /** External live URL — set to null to hide the "Visit site" button. */
  url: string | null
  caseStudy: {
    overview: string
    sections: CaseStudySection[]
    gallery: { src: string; alt: string; caption: string }[]
    metrics: { value: string; label: string }[]
  }
}

export interface ExperienceEntry {
  period: string
  role: string
  company: string
  location: string
  points: string[]
}

/* -------------------------------------------------------------------------- */

export const site = {
  name: 'Athena Marlowe',
  monogram: 'AM',
  role: 'Creative Developer & Digital Art Director',
  /**
   * Hero statement — three parts; the middle part renders in italic gold.
   * (Array form lets the accent stay in the content file.)
   */
  statement: [
    'I build ',
    'cinematic',
    ' digital experiences — art direction, motion and engineering, held to the same standard.',
  ],
  /**
   * Hero headline — two beats (Askane-style): line 1 plain,
   * line 2 italic gold. The eyebrow sits above it.
   */
  hero: {
    eyebrow: 'Creative Developer & Digital Art Director',
    titleLine1: 'Art directed by eye.',
    titleLine2: 'Engineered to the pixel.',
  },
  location: 'Kuala Lumpur, Malaysia',
  timezone: 'Asia/Kuala_Lumpur',
  availability: 'Available for select projects — Q1 2027',
  email: 'hello@athenamarlowe.com',
  /** Set to a path like '/resume.pdf' to enable the résumé link, or null to hide it. */
  resumeUrl: null as string | null,
  socials: [
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com' },
    { label: 'Instagram', href: 'https://www.instagram.com' },
    { label: 'Are.na', href: 'https://www.are.na' },
  ] satisfies SocialLink[],
}

export const nav: NavItem[] = [
  { id: 'home', label: 'Home', index: '00' },
  { id: 'about', label: 'About', index: '01' },
  { id: 'expertise', label: 'Expertise', index: '02' },
  { id: 'work', label: 'Work', index: '03' },
  { id: 'experience', label: 'Experience', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
]

export const about = {
  eyebrow: 'About',
  statement: ['Design is a discipline.', 'Development is a craft.', 'I refuse to compromise either.'],
  paragraphs: [
    'For eight years I have worked at the intersection of design and engineering — partnering with studios and brands to translate ambitious art direction into fast, fluid, production-grade websites.',
    'My approach is editorial: every layout earns its whitespace, every animation earns its duration, every interaction earns its place. I prototype in code, obsess over easing curves, and treat performance as an aesthetic.',
    'The result is work that feels inevitable — quietly luxurious, technically impeccable, and impossible to mistake for a template.',
  ],
  image: 'img/about.jpg',
  imageAlt: 'A dark design atelier at night, lit by a single shaft of golden light',
  stats: [
    { value: 8, suffix: '+', label: 'Years of craft' },
    { value: 42, suffix: '', label: 'Projects shipped' },
    { value: 11, suffix: '', label: 'Industry awards' },
  ],
}

export const marqueeWords = [
  'Art Direction',
  'Creative Development',
  'Motion Design',
  'WebGL',
  'Design Systems',
  'Interaction',
]

export const expertise: ExpertiseItem[] = [
  {
    index: '01',
    title: 'Creative Development',
    description:
      'Bespoke front-ends built from the art direction down — component architecture, typography systems and pixel-precise execution that survives real content.',
    tags: ['React', 'TypeScript', 'Next.js', 'Vite', 'Accessibility'],
  },
  {
    index: '02',
    title: 'Motion & Interaction',
    description:
      'Choreographed scroll narratives, page transitions and micro-interactions engineered with GSAP — timing, easing and restraint as design tools.',
    tags: ['GSAP', 'ScrollTrigger', 'SplitText', 'Lenis', 'Web Animations'],
  },
  {
    index: '03',
    title: 'WebGL & Real-time',
    description:
      'Selective shader work and 3D moments that make a page feel alive — image distortion, particle fields and generative textures, tuned to stay 60fps.',
    tags: ['Three.js', 'GLSL', 'Shaders', 'Canvas', 'Performance'],
  },
  {
    index: '04',
    title: 'Art Direction',
    description:
      'Visual systems for digital products — identity translation, editorial layout, image treatment and the details that make a brand feel expensive online.',
    tags: ['Typography', 'Layout', 'Prototyping', 'Figma', 'Design Systems'],
  },
]

export const projects: Project[] = [
  {
    id: 'maison-lumiere',
    index: '01',
    title: 'Maison Lumière',
    subtitle: 'Digital flagship for a couture house',
    year: '2026',
    role: 'Art Direction & Lead Development',
    client: 'Maison Lumière — Paris',
    stack: ['React', 'GSAP', 'WebGL', 'Shopify Hydrogen'],
    description:
      'A couture e-commerce experience where product pages unfold like editorials — silk-smooth transitions, liquid imagery and a checkout that never breaks the spell.',
    image: 'img/project-01.jpg',
    imageAlt: 'Black silk fabric with a gold chain necklace under dramatic light',
    url: null,
    caseStudy: {
      overview:
        'Maison Lumière asked for a flagship that could carry the weight of a couture house online — without defaulting to the familiar luxury-brand playbook of parallax hero videos and sterile grids.',
      sections: [
        {
          heading: 'The Challenge',
          body: [
            'The existing store treated garments as catalogue entries. The new site had to make each piece feel singular, while keeping the shopping flow fast enough for a global audience on mobile.',
            'Every transition had to read as tailoring: precise, quiet, and expensive.',
          ],
        },
        {
          heading: 'The Approach',
          body: [
            'I built an editorial system first — a typographic grid, an image treatment language and a motion vocabulary — then mapped the commerce flow onto it so no step felt like leaving the story.',
            'Product imagery runs through a custom WebGL shader for liquid hover distortion; page transitions use masked clip-path wipes choreographed with GSAP and Lenis so scroll never stutters.',
          ],
        },
        {
          heading: 'The Outcome',
          body: [
            'A flagship that launched to a 34% lift in average session depth and became the reference the house uses for every subsequent digital campaign.',
            'Lighthouse performance held at 96 across the catalogue despite the shader work — achieved by shipping WebGL only on capable devices and degrading to CSS treatments elsewhere.',
          ],
        },
      ],
      gallery: [
        { src: 'img/detail-01.jpg', alt: 'Macro detail of black silk with gold thread', caption: 'Material study — silk & gold thread' },
        { src: 'img/about.jpg', alt: 'Design atelier interior', caption: 'Art direction sessions, Paris' },
      ],
      metrics: [
        { value: '+34%', label: 'Session depth' },
        { value: '96', label: 'Lighthouse perf' },
        { value: '1.2s', label: 'LCP on 4G' },
      ],
    },
  },
  {
    id: 'atlas-of-silence',
    index: '02',
    title: 'Atlas of Silence',
    subtitle: 'Archive site for a brutalist architecture practice',
    year: '2025',
    role: 'Design Engineering',
    client: 'Atelier Kestrel — Lisbon',
    stack: ['Astro', 'GSAP ScrollTrigger', 'Sanity CMS', 'Mapbox'],
    description:
      'A monolithic, museum-grade archive of concrete works — scroll-driven spatial storytelling with an interactive atlas of every built project.',
    image: 'img/project-02.jpg',
    imageAlt: 'Brutalist concrete structure at dusk with a glowing vertical light slot',
    url: null,
    caseStudy: {
      overview:
        'Atelier Kestrel’s twenty-year body of work deserved an archive with the presence of their buildings: heavy, precise, and quietly monumental.',
      sections: [
        {
          heading: 'The Challenge',
          body: [
            'Hundreds of drawings, photographs and specifications lived in disorganised drives. The site had to function as both public archive and a quiet statement of the practice’s philosophy.',
          ],
        },
        {
          heading: 'The Approach',
          body: [
            'A dark editorial system organised around a strict concrete-grey palette, with projects revealed through scroll-scrubbed image masks that mimic light moving across a façade.',
            'An interactive atlas maps every commission; archive pages are statically rendered for SEO and animated progressively once hydrated.',
          ],
        },
        {
          heading: 'The Outcome',
          body: [
            'The archive became the practice’s primary business-development tool, with inbound project enquiries doubling in the first quarter after launch.',
          ],
        },
      ],
      gallery: [
        { src: 'img/detail-02.jpg', alt: 'Close-up of board-formed concrete texture', caption: 'Material — board-formed concrete' },
        { src: 'img/project-04.jpg', alt: 'Misty landscape near a building site', caption: 'Site context, Serra de Sintra' },
      ],
      metrics: [
        { value: '2×', label: 'Inbound enquiries' },
        { value: '180+', label: 'Archive entries' },
        { value: '100', label: 'SEO / Lighthouse' },
      ],
    },
  },
  {
    id: 'nocturne-audio',
    index: '03',
    title: 'Nocturne Audio',
    subtitle: 'Launch experience for a reference headphone',
    year: '2025',
    role: 'Creative Development & WebGL',
    client: 'Nocturne — Copenhagen',
    stack: ['React', 'Three.js', 'GLSL', 'GSAP'],
    description:
      'A product launch staged in darkness — a single headphone rotating in shader-lit space, with scroll conducting light, sound and specification.',
    image: 'img/project-03.jpg',
    imageAlt: 'Matte black over-ear headphones on a dark stone pedestal',
    url: null,
    caseStudy: {
      overview:
        'Nocturne’s flagship headphone is an instrument of restraint. The launch site had to sell it the same way a listening room does: one object, perfect light, no noise.',
      sections: [
        {
          heading: 'The Challenge',
          body: [
            'Spec-sheet marketing was failing a product whose entire proposition was sensory. The site needed to make people feel the object before they read a single number.',
          ],
        },
        {
          heading: 'The Approach',
          body: [
            'A continuous WebGL scene holds the product in a void; scroll acts as a lighting console — key light, rim light and material roughness are all scrubbed to scroll position.',
            'Technical sections dissolve into the same scene as annotated diagrams, so the narrative never cuts away from the object.',
          ],
        },
        {
          heading: 'The Outcome',
          body: [
            'The launch film and site won two industry awards and sold through the first production run in eleven days.',
          ],
        },
      ],
      gallery: [
        { src: 'img/detail-03.jpg', alt: 'Macro detail of a knurled metal dial', caption: 'Detail — machined aluminium dial' },
        { src: 'img/project-01.jpg', alt: 'Silk texture study', caption: 'Campaign still life' },
      ],
      metrics: [
        { value: '11 days', label: 'First run sold out' },
        { value: '2', label: 'Industry awards' },
        { value: '60fps', label: 'On mid-range mobile' },
      ],
    },
  },
  {
    id: 'verdant',
    index: '04',
    title: 'Verdant',
    subtitle: 'Brand platform for a regenerative retreat',
    year: '2024',
    role: 'Art Direction & Development',
    client: 'Verdant — Cameron Highlands',
    stack: ['SvelteKit', 'GSAP', 'Mapbox', 'Storyblok'],
    description:
      'A slow, atmospheric brand platform — fog, topography and typography moving at the pace of the retreat itself.',
    image: 'img/project-04.jpg',
    imageAlt: 'Fog-shrouded forest at dawn with faint golden light',
    url: null,
    caseStudy: {
      overview:
        'Verdant sells stillness. Every decision on the site — pace, palette, density — was measured against a single question: does this feel like arriving somewhere quiet?',
      sections: [
        {
          heading: 'The Challenge',
          body: [
            'The hospitality group needed a platform that could carry both brand storytelling and direct bookings without the usual template-booking-widget split personality.',
          ],
        },
        {
          heading: 'The Approach',
          body: [
            'A muted, fog-toned design system with deliberately slow motion curves; topographic line work drawn from the actual site survey animates as you scroll.',
            'Booking is woven into the narrative — availability appears where the story mentions staying, never as an abrupt hand-off.',
          ],
        },
        {
          heading: 'The Outcome',
          body: [
            'Direct bookings overtook OTAs within six months, and the site won a regional design award for craft.',
          ],
        },
      ],
      gallery: [
        { src: 'img/detail-04.jpg', alt: 'Macro detail of dew on a dark fern', caption: 'Dawn study — Cameron Highlands' },
        { src: 'img/about.jpg', alt: 'Atelier interior', caption: 'Brand workshops' },
      ],
      metrics: [
        { value: '6 mo', label: 'Direct > OTA bookings' },
        { value: '+58%', label: 'Booking conversion' },
        { value: '1', label: 'Regional design award' },
      ],
    },
  },
]

export const experience: ExperienceEntry[] = [
  {
    period: '2023 — Present',
    role: 'Senior Creative Developer',
    company: 'Studio Noir',
    location: 'Remote · Paris',
    points: [
      'Lead development on award-winning sites for fashion and culture clients, owning the build from prototype to launch.',
      'Established the studio’s motion system — a shared GSAP toolkit that cut interaction build time by roughly 40%.',
      'Mentor two developers and run the internal critique on typography and motion.',
    ],
  },
  {
    period: '2021 — 2023',
    role: 'Creative Developer',
    company: 'Halcyon Digital',
    location: 'Singapore',
    points: [
      'Shipped 14 campaign sites and two digital flagships with a perfect record of on-time launches.',
      'Introduced WebGL to the studio’s toolkit; first project won Site of the Day within a week of launch.',
      'Partnered with design leads to define scroll and transition systems used across the agency.',
    ],
  },
  {
    period: '2019 — 2021',
    role: 'Frontend Developer',
    company: 'Bureau Kestrel',
    location: 'Kuala Lumpur',
    points: [
      'Built responsive, accessible front-ends for editorial and e-commerce clients.',
      'Rebuilt the agency site in six weeks — 98 Lighthouse performance, three industry shortlists.',
    ],
  },
  {
    period: '2018 — 2019',
    role: 'Independent Freelance',
    company: 'Self-directed',
    location: 'Kuala Lumpur',
    points: [
      'Designed and developed sites for local galleries, ateliers and founders — the years the craft was forged.',
    ],
  },
]

export const awards = [
  'Awwwards — Site of the Day ×3',
  'FWA — Site of the Day',
  'CSS Design Awards — Best Innovation',
]

/* PLACEHOLDER — replace with real collaborators/clients, or delete the
   array (and the <TrustBar /> in App.tsx) to remove the section. */
export const clients = [
  'Maison Lumière',
  'Atelier Kestrel',
  'Nocturne',
  'Verdant',
  'Studio Noir',
  'Halcyon Digital',
]

/* PLACEHOLDER — replace with real quotes, or delete the array (and the
   <Testimonials /> section in App.tsx) to remove it. */
export const testimonials = [
  {
    quote:
      'The site feels like nothing else in our category — every scroll is considered, and the craft shows in every pixel.',
    name: 'Camille Rousseau',
    role: 'Brand Director, Maison Lumière',
  },
  {
    quote:
      'Rare to find someone who can hold both the art direction and the engineering to this standard. Our launch sold through in eleven days.',
    name: 'Jonas Berg',
    role: 'Founder, Nocturne Audio',
  },
  {
    quote:
      'Precision, taste and zero drama. The archive became the best business-development tool we own.',
    name: 'Inês Carvalho',
    role: 'Partner, Atelier Kestrel',
  },
]

export const contact = {
  eyebrow: 'Contact',
  headline: ['Let’s make something', 'unforgettable.'],
  headlineAccent: 'unforgettable.',
  invitation:
    'Have a launch, a flagship or a story that deserves better than a template? I take on a small number of projects each year — tell me about yours.',
  socialsNote: 'Elsewhere',
}
