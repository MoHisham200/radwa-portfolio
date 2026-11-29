// Projects, in display order. The copy is kept word for word.
// null means "not provided yet": leave it empty and hide whatever depends on it.
//
// These are brands she did work for: no project page says she was employed there.
// period: { year } and, only where known, duration. year may be a range written as text.
// Tjartii and Digitopia follow her experience dates in about.js.
//
// videos: every item must be shown on a TV screen on the site. Never drop one.
//   { type: 'file', src, title }
//   { type: 'instagram', url }
//   { type: 'tiktok', url }
// On 'file' items src stays null: tools/prepare-media.ps1 makes public/video/<slug>-NN.mp4 and
// lists the files with their sizes in media.js, in the same order as the 'file' items here.
// Original file paths are kept in docs/media-sources.json, also in that order (not part of the site).
export const projects = [
  {
    slug: 'tjartii',
    order: 1,
    name: 'Tjartii',
    descriptor: null, // not provided: hide this line
    tagline: null,
    headline: 'Some brands are built. Others are born from a vision.',
    story:
      'I started this journey from scratch, founding and building a Saudi digital marketing company from the ground up — turning an initial idea into a brand with its own identity, direction, and vision.',
    role: {
      title: 'Social Media Specialist',
      items: ['Brand development', 'Marketing strategy', 'planning'],
    },
    period: { year: '2023 – 2025' },
    results: null,
    links: [
      { type: 'instagram', url: 'https://www.instagram.com/tjartii_platform' },
      { type: 'linktree', url: 'https://linktr.ee/tjartii_platform' },
    ],
    videos: [
      { type: 'file', src: null, title: null },
      { type: 'file', src: null, title: null },
      { type: 'instagram', url: 'https://www.instagram.com/reel/DK9emiQBqcH/' },
      { type: 'instagram', url: 'https://www.instagram.com/reel/DCW5Moiqwpl/' },
      { type: 'instagram', url: 'https://www.instagram.com/reel/C8ppeJmNUkL/' },
      { type: 'instagram', url: 'https://www.instagram.com/reel/DAQJqh2s3Zn/' },
      // Resolved from https://vt.tiktok.com/ZSsUd1F75/ (tracking parameters removed).
      { type: 'tiktok', url: 'https://www.tiktok.com/@tjartii_platform/video/7447533155772386568' },
    ],
  },
  {
    slug: 'besharp',
    order: 2,
    name: 'BeSharp',
    descriptor: 'A Saudi Coffee E-commerce Store',
    tagline: null,
    headline: 'What if selling coffee was as fun as drinking it?',
    story:
      'For BeSharp, I developed a playful and humorous content direction designed to make coffee lovers smile, connect with the brand, and feel encouraged to make a purchase. The goal was to turn everyday coffee moments into relatable content that captures attention and makes the brand memorable.',
    role: {
      title: null,
      items: ['Creative content direction', 'Humorous copywriting', 'Social media content planning'],
    },
    period: { year: 2026 },
    results: null,
    links: [], // no links yet
    videos: [],
  },
  {
    slug: 'digitopia',
    order: 3,
    name: 'Digitopia',
    descriptor: 'An Egyptian Academy for Marketing & Programming Education',
    tagline: null,
    headline: 'How do you make education speak the language of a new generation?',
    story:
      'I started working with Digitopia from scratch, focusing on building a digital presence that connects with Gen Z through relevant trends, engaging content, and a creative visual direction that reflects their interests and online culture.',
    role: {
      title: null,
      items: ['creative ideas', 'Social media direction', 'Visual style exploration'],
    },
    period: { year: 2025, duration: '5 Months' },
    results: null,
    links: [], // no links yet
    videos: [
      { type: 'instagram', url: 'https://www.instagram.com/reel/DFvHyeWN8sc/' },
      { type: 'instagram', url: 'https://www.instagram.com/reel/DFvFITltg7R/' },
    ],
  },
  {
    slug: 'mapcore',
    order: 4,
    name: 'MapCore',
    descriptor: 'A US-Based Company · International Audience',
    tagline: 'NEW MARKET. NEW RULES. NEW PERSPECTIVE',
    headline: 'Different markets demand different minds.',
    story:
      "Working with MapCore introduced me to a new creative challenge: developing content for a US-based company targeting an international, English-speaking audience. The project pushed me to explore different creative approaches, adapt to a new audience's expectations, and step beyond familiar content styles to deliver ideas that felt relevant, fresh, and distinctive.",
    role: {
      title: null,
      items: ['Brand establishment & development', 'Marketing strategy', 'planning'],
    },
    period: { year: 2024 },
    results: null,
    links: [], // no links yet
    videos: [
      { type: 'file', src: null, title: null },
      { type: 'file', src: null, title: null },
    ],
  },
  {
    slug: 'sheraa',
    order: 5,
    name: "Shera'a",
    descriptor: 'A Saudi-Based Digital Marketing Agency',
    tagline: null,
    headline: 'Every brand has a beginning. This was one of them.',
    story:
      "Shera'a was a Saudi digital marketing agency starting from the ground up. My role involved contributing to its early marketing journey, helping shape its digital presence and develop its communication direction from the very beginning.",
    role: {
      title: null,
      items: ['Social media strategy', 'Creative content development'],
    },
    period: { year: 2026 },
    results: null,
    links: [], // no links yet
    videos: [],
  },
  {
    slug: 'sliply',
    order: 6,
    name: 'Sliply',
    descriptor: 'A Specialized Store for Kindle Templates',
    tagline: null,
    headline: 'Not every product comes with an established audience. Some need one to be created.',
    story:
      "Sliply was a unique challenge for me. Working with a niche market like Kindle templates meant introducing a less familiar product, building audience awareness, and finding creative ways to make people interested in something they weren't necessarily looking for. Through a strategic social media approach and engaging content, I managed to achieve remarkable results and create stronger interest in the product.",
    role: {
      title: null,
      items: ['Social media strategy', 'Creative content development', 'Content planning'],
    },
    period: { year: 2025 },
    results: null, // no numbers: show no numbers section. Never invent any.
    links: [], // no links yet
    videos: [
      { type: 'file', src: null, title: null },
    ],
  },
  {
    slug: 'nifas',
    order: 7,
    name: 'Nifas',
    descriptor: 'A Saudi Brand Specializing in Breastfeeding & Baby Care',
    tagline: null,
    headline: "A brand shouldn't just be seen online. It should be part of the conversation.",
    story:
      "With Nifas, my focus was on strengthening the brand's presence through social media and PR, while identifying opportunities to connect with its audience through relevant Saudi occasions, events, and exhibition booths. I worked on turning these opportunities into meaningful brand exposure, creating stronger audience connections, and achieving significant results through a more integrated approach.",
    role: {
      title: null,
      items: ['Social Media Management', 'PR & Brand Awareness', 'Content Planning & Creation'],
    },
    period: { year: 2025 },
    results: null, // no numbers: show no numbers section. Never invent any.
    links: [], // no links yet
    videos: [],
  },
  {
    slug: 'rubaiyat',
    order: 8,
    name: 'Rubaiyat',
    descriptor: 'A Saudi Educational Platform Offering Diverse Professional Courses',
    tagline: null,
    headline: 'Learning comes in different forms, and so does the way we market it.',
    story:
      'Rubaiyat is a Saudi-based educational brand offering a variety of courses, including English language learning, Human Resources, and other professional development programs. The creative challenge was to communicate different learning opportunities in a way that highlights their value, speaks to the right audience, and makes each course worth exploring.',
    role: {
      title: null,
      items: ['Content Planning'],
    },
    period: { year: 2026 },
    results: null,
    links: [], // no links yet
    videos: [],
  },
];
