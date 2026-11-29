// Home: the hero, a thin ticker, MEET RADWA, the numbers, THE STORY BEHIND THE IDEAS,
// SELECTED WORK on a film reel, and the closing call. Motion lives in home-motion.js.
import { site } from '../../data/site.js';
import { projects } from '../../data/projects.js';
import { h } from '../dom.js';
import { coverOf, picture, storyNo } from '../parts.js';
import { storyFrame } from '../story-frame.js';
import { numbers } from '../numbers.js';
import { band } from '../ticker.js';
import { heroTv } from '../hero-tv.js';
import { hero } from '../hero.js';
import { homeMotion } from '../home-motion.js';

// Headlines arrive word by word; each word sits in a mask it rises out of.
const split = (tag, cls, text) => h(tag, { class: cls, 'data-split-words': '' }, text.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
const kicker = (text) => h('p', { class: 'home-kicker', 'data-fade': '' }, text);

// A splice between two scenes: the two halves of the film slide past each other.
const cut = () => h('div', { class: 'film-cut', 'aria-hidden': 'true' }, h('i'), h('i'));

const meet = () =>
  h('section', { class: 'home-section home-meet' },
    h('div', { class: 'wrap' },
      kicker(site.sections.onAirWith),
      split('h2', 'home-title home-title-xl', site.meet.title),
      h('div', { 'data-parallax': '26' }, split('p', 'home-statement', site.meet.headline)),
      h('p', { class: 'home-lead', 'data-fade': '' }, site.meet.intro),
      // The numbers belong to MEET RADWA: a thin line leads from her words down to them.
      numbers()));

function story() {
  const still = storyFrame();
  const element = h('section', { class: 'home-section home-story' },
    h('div', { class: 'wrap home-story-grid' },
      h('div', { class: 'home-story-text', 'data-parallax': '30' },
        kicker(site.sections.backstory),
        split('h2', 'home-title', site.story.title),
        site.story.paragraphs.map((text) => h('p', { 'data-fade': '' }, text))),
      still.element));
  return { element, frame: still.element, counter: still.counter, destroy: still.destroy };
}
function selectedWork() {
  const track = h('ul', { class: 'reel-track' }, projects.map((p) =>
    h('li', { class: 'reel-card' },
      h('a', { class: 'reel-link', href: `#${p.slug}` },
        h('span', { class: 'reel-frame fx-photo' }, picture(coverOf(p.slug), '', { sizes: '(max-width: 56rem) 72vw, 22rem' })),
        h('span', { class: 'reel-meta' },
          h('span', { class: 'reel-no' }, storyNo(p)),
          h('span', { class: 'reel-name' }, p.name),
          p.descriptor && h('span', { class: 'reel-desc' }, p.descriptor))))));
  const viewport = h('div', { class: 'reel-viewport' }, track);
  const element = h('section', { class: 'home-section home-work' },
    h('div', { class: 'wrap home-work-head' },
      split('h2', 'home-title', site.homePage.selected),
      h('a', { class: 'home-btn home-btn-line', href: '#work', 'data-fade': '' }, site.homePage.viewAll)),
    viewport);
  return { element, track, viewport };
}

const closing = () =>
  h('section', { class: 'home-section home-closing' },
    h('div', { class: 'wrap' },
      kicker(site.sections.comingUp),
      split('h2', 'home-title', site.teaser.title),
      h('p', { class: 'home-lead', 'data-fade': '' }, site.teaser.text),
      h('a', { class: 'home-btn home-btn-light', href: '#work', 'data-fade': '' }, site.teaser.cta)));

export function home() {
  const tv = heroTv();
  const front = hero(tv);
  const storyPart = story();
  const work = selectedWork();
  return {
    title: site.hero.masthead,
    nodes: [front.element, band(site.homePage.ticker), meet(), cut(), storyPart.element,
      band(site.ribbons.roles, { cls: 'home-ticker-thin', direction: -1, speed: 22 }), work.element, cut(),
      band(projects.map((p) => p.name), { cls: 'home-ticker-thin home-ticker-light', speed: 24 }), closing()],
    // Called once the page is in the document, so ScrollTrigger can measure it.
    mount: (view) => homeMotion(view, { hero: front.element, frame: storyPart.frame, counter: storyPart.counter, work }),
    destroy: () => { tv.destroy(); front.destroy(); storyPart.destroy(); },
  };
}
