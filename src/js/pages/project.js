// One template for every project: BACK TO WORK, the name and its credits; THE STORY;
// THE FOOTAGE (reels, and wide screens); THE FRONT PAGES as a carousel and a grid with a viewer;
// the brand's links; MORE STORIES with the Work cards; NEXT PROJECT.
// Only what exists in the data is shown.
import { site } from '../../data/site.js';
import { projects } from '../../data/projects.js';
import { media } from '../../data/media.js';
import { h } from '../dom.js';
import { picture, storyNo } from '../parts.js';
import { videoTv, facadeTv } from '../embeds.js';
import { lightbox } from '../lightbox.js';
import { carousel } from '../carousel.js';
import { reels, soundSwitch } from '../reels.js';
import { storyCarousel } from '../story-carousel.js';
import { projectMotion } from '../project-motion.js';
import { projectCard } from './work.js';

const text = site.projectPage;
const periodText = (period) => period && [period.year, period.duration].filter(Boolean).join(' · ');

// Headlines arrive word by word; each word sits in a mask it rises out of.
const split = (tag, cls, words) => h(tag, { class: cls, 'data-split-words': '' }, words.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
const kicker = (tag, words) => h(tag, { class: 'pj-kicker', 'data-fade': '' }, words);

// A credit row exists only when there is something to put in it.
const credit = (label, ...values) => {
  const shown = values.flat().filter(Boolean);
  return shown.length ? h('div', { class: 'pj-credit' }, h('dt', {}, label), shown.map((value) => h('dd', {}, value))) : null;
};

function head(p) {
  return h('header', { class: 'pj-head' },
    h('div', { class: 'wrap' },
      h('a', { class: 'pj-back', href: '#work' }, h('span', { 'aria-hidden': 'true' }, '← '), text.back),
      h('p', { class: 'pj-number' }, storyNo(p)),
      split('h1', 'pj-name', p.name),
      h('dl', { class: 'pj-credits', 'data-fade': '' },
        credit(text.brand, p.descriptor, p.tagline),
        credit(site.sections.byline, p.role.title, p.role.items.join(' · ')),
        credit(text.dates, periodText(p.period)))));
}

const story = (p) =>
  h('section', { class: 'pj-section' },
    h('div', { class: 'wrap pj-story' },
      h('div', {}, kicker('h2', site.sections.story), p.headline && split('p', 'pj-headline', p.headline)),
      h('p', { class: 'pj-text', 'data-fade': '' }, p.story)));

// The logo animation (Tjartii and Digitopia) plays alone on one TV at the video's real shape.
const logoScreen = (p) => {
  const item = media.projects[p.slug].logo;
  if (!item) return null;
  const name = `${p.name} · ${site.ui.logoReel}`;
  return h('section', { class: 'pj-section pj-logo', 'aria-label': name },
    h('div', { class: 'wrap' }, videoTv(item, 0, name, { logo: true })));
};

// Every video gets a screen: upright ones in the reels viewer, wide ones on their own below.
function footage(p) {
  if (!p.videos.length) return null;
  let file = 0;
  const entries = p.videos.map((item) => {
    const local = item.type === 'file' ? media.projects[p.slug].videos[file++] : null;
    return { item, local, wide: Boolean(local && local.w > local.h) };
  });
  let section = null;
  const sound = soundSwitch(() => section.querySelectorAll('video'));
  const screen = (entry, i) => {
    const name = `${p.name} · ${site.ui.reel} ${i + 1}`;
    const set = entry.local ? videoTv(entry.local, i + 1, name) : facadeTv(entry.item, i + 1, name);
    set.removeAttribute('data-reveal');
    if (entry.local) set.append(sound());
    return set;
  };
  // Channel numbers run through the upright videos first, then the wide ones.
  const ordered = [...entries.filter((e) => !e.wide), ...entries.filter((e) => e.wide)].map((entry, i) => ({ ...entry, set: screen(entry, i) }));
  const tall = ordered.filter((e) => !e.wide).map((e) => e.set);
  const wide = ordered.filter((e) => e.wide).map((e) => e.set);
  section = h('section', { class: 'pj-section pj-ruled' },
    h('div', { class: 'wrap' },
      kicker('h2', site.sections.footage),
      tall.length ? h('div', { 'data-fade': '' }, reels(tall, p.name)) : null,
      wide.map((set) => h('div', { class: 'pj-wide', 'data-fade': '' }, set))));
  // Media events do not bubble, so they are caught on the way down.
  ['play', 'pause'].forEach((type) => section.addEventListener(type, sound.sync, true));
  return section;
}
// On black: the carousel to leaf through the designs, then all of them in columns,
// each at its own shape.
function frontPages(p, viewer, images) {
  const cells = images.map((image, i) => {
    const button = h('button', { type: 'button', class: 'pj-shot fx-photo', 'aria-label': `${p.name} ${site.ui.design} ${i + 1}` },
      picture(image, '', { sizes: '(max-width: 26rem) 90vw, (max-width: 56rem) 45vw, 22rem' }));
    button.addEventListener('click', () => viewer.open(i, button));
    return h('li', { 'data-fade': '' }, button);
  });
  return h('section', { class: 'pj-section pj-dark' },
    h('div', { class: 'wrap' },
      kicker('h2', site.sections.frontPages),
      h('div', { class: 'pj-feature', 'data-fade': '' }, carousel(images, p.name, (i, from) => viewer.open(i, from))),
      h('ul', { class: 'pj-grid', 'aria-label': site.social.allDesigns }, cells)));
}

// One Instagram carousel post, at the very end of the page (Sheraa only).
function carouselPost(p) {
  const items = media.projects[p.slug].carousel;
  if (!items?.length) return null;
  const post = storyCarousel(items, p.name);
  const section = h('section', { class: 'pj-section pj-dark pj-carousel' },
    h('div', { class: 'wrap' }, kicker('h2', text.carouselLabel), h('div', { 'data-fade': '' }, post.element)));
  return { section, destroy: post.destroy };
}

const links = (p) => (p.links.length
  ? h('div', { class: 'wrap pj-links', 'data-fade': '' },
    p.links.map((link) => h('a', { class: 'pj-btn', href: link.url, target: '_blank', rel: 'noopener' }, `${p.name} · ${site.ui[link.type]} ↗`)))
  : null);

export function project(p) {
  const images = media.projects[p.slug].images;
  const viewer = lightbox(images, (i) => `${p.name} ${site.ui.design} ${i + 1}`);
  // The other stories, in reading order, starting with the next one.
  const at = projects.indexOf(p);
  const others = projects.slice(at + 1).concat(projects.slice(0, at));
  const cards = h('ul', { class: 'wk-grid' }, others.map((other) => {
    const card = projectCard(other, 'h3');
    card.setAttribute('data-fade', '');
    return card;
  }));
  const more = h('section', { class: 'pj-section pj-ruled' },
    h('div', { class: 'wrap' },
      split('h2', 'pj-title', site.sections.moreStories),
      cards,
      h('div', { class: 'pj-next', 'data-fade': '' },
        h('a', { class: 'pj-btn pj-btn-solid', href: `#${others[0].slug}` }, `${text.next} →`))));
  const post = carouselPost(p);
  return {
    title: p.name,
    // Designs come first, then the videos; the logo animation, when there is one, opens the list.
    nodes: [head(p), story(p), logoScreen(p), images.length ? frontPages(p, viewer, images) : null, footage(p), links(p), more, post?.section, viewer.element].filter(Boolean),
    mount: (view) => projectMotion(view, { cards }),
    destroy: () => { viewer.destroy(); post?.destroy(); },
  };
}
