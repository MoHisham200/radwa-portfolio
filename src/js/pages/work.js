// Work: SELECTED WORK, a grid of all the projects; each card is a black film strip
// holding three whole frames of the project, with its name and year underneath.
import { site } from '../../data/site.js';
import { projects } from '../../data/projects.js';
import { work as page } from '../../data/work.js';
import { media } from '../../data/media.js';
import { h } from '../dom.js';
import { coverOf, picture } from '../parts.js';
import { workMotion } from '../work-motion.js';
import { about } from '../../data/about.js';
import { band } from '../ticker.js';

// The cover first, then the next two upright or square designs, so every frame fits its strip.
function shots(slug) {
  const cover = coverOf(slug);
  const rest = media.projects[slug].images.filter((image) => image !== cover && image.w <= image.h * 1.05);
  return [cover, ...rest.slice(0, 2)];
}

// Also used by MORE STORIES on project pages; there the name is a smaller heading level.
export function projectCard(p, level = 'h2', first = false) {
  const strip = h('span', { class: 'wk-strip' },
    h('span', { class: 'wk-frames' }, shots(p.slug).map((image, n) =>
      // The frame takes the picture's own shape, so nothing is ever cropped.
      h('span', { class: 'wk-frame fx-photo', style: `--r:${image.w / image.h}` }, picture(image, '', { sizes: '(max-width: 40rem) 72vw, 18rem', draggable: 'false', ...(first && n === 0 ? { loading: 'eager', fetchpriority: 'high' } : {}) })))));
  const logo = page.logo[p.slug];
  const link = h('a', { class: 'wk-card', href: `#${p.slug}` },
    strip,
    h('div', { class: 'wk-caption' },
      h('div', { class: 'wk-title' },
        logo && h('img', { class: 'wk-logo', src: `${import.meta.env.BASE_URL}${logo}`, alt: '' }),
        h(level, { class: 'wk-name' }, p.name)),
      p.period && h('span', { class: 'wk-year' }, String(p.period.year))));
  return h('li', { class: 'wk-item' }, link);
}

export function work() {
  const items = projects.map((p, i) => projectCard(p, 'h2', i === 0));
  const grid = h('ul', { class: 'wk-grid' }, items);
  return {
    title: site.sections.archive,
    nodes: [
      h('header', { class: 'wrap wk-head' },
        h('h1', { class: 'wk-heading' }, page.heading),
        h('p', { class: 'wk-sub' }, site.work.title)),
      h('div', { class: 'wrap wk-body' }, grid),
      // Her introduction to the archive, word for word.
      h('section', { class: 'wk-close' },
        band(projects.map((p) => p.name), { cls: 'home-ticker-thin wk-close-band', speed: 24 }),
        h('div', { class: 'wrap wk-close-body' },
          site.work.paragraphs.map((text) => h('p', { 'data-close': '' }, text)),
          h('a', { class: 'wk-cta', href: '#contact', 'data-close': '' }, about.contactButton))),
    ],
    mount: (view) => workMotion(view, { grid, items }),
  };
}
