// Home: the hero, a thin ticker, MEET RADWA, the numbers, THE STORY BEHIND THE IDEAS,
// SELECTED WORK on a film reel, and the closing call. Motion lives in home-motion.js.
import { site } from '../../data/site.js';
import { stats } from '../../data/stats.js';
import { projects } from '../../data/projects.js';
import { media } from '../../data/media.js';
import { photos } from '../config.js';
import { h } from '../dom.js';
import { coverOf, fullName, picture, storyNo } from '../parts.js';
import { heroTv } from '../hero-tv.js';
import { hero } from '../hero.js';
import { homeMotion } from '../home-motion.js';

// Headlines arrive word by word; each word sits in a mask it rises out of.
const split = (tag, cls, text) => h(tag, { class: cls, 'data-split-words': '' }, text.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
const kicker = (text) => h('p', { class: 'home-kicker', 'data-fade': '' }, text);

// Runs on the same engine as every strip on the site (ribbon.js through ticker.js).
function ticker() {
  const items = site.homePage.ticker;
  const line = h('div', { class: 'words-line words-ticker' },
    h('ul', { class: 'words-still' }, items.map((text) => h('li', {}, text))),
    h('div', { class: 'words-window', 'aria-hidden': 'true' }, h('div', { class: 'words-track' })));
  line.words = {
    speed: 30,
    direction: 1,
    makeSet: () => h('div', { class: 'words-set' }, items.map((text) => [h('span', { class: 'ticker-item' }, text), h('i', { class: 'ticker-sep' })])),
  };
  return h('div', { class: 'home-ticker' }, line);
}

const meet = () =>
  h('section', { class: 'home-section home-meet' },
    h('div', { class: 'wrap' },
      kicker(site.sections.onAirWith),
      split('h2', 'home-title home-title-xl', site.meet.title),
      split('p', 'home-statement', site.meet.headline),
      h('p', { class: 'home-lead', 'data-fade': '' }, site.meet.intro)));

const numbers = () =>
  h('section', { class: 'home-numbers', 'aria-label': site.sections.numbers },
    h('div', { class: 'wrap' },
      h('dl', { class: 'home-stats' }, stats.map((s) =>
        h('div', { 'data-fade': '' }, h('dt', {}, s.label), h('dd', {}, h('span', { 'data-count': s.value }, s.value)))))));

function story() {
  const counter = h('span', {}, `${site.homePage.frame} 0001`);
  const frame = h('figure', { class: 'story-frame' },
    h('div', { class: 'story-frame-bar', 'aria-hidden': 'true' }, counter, h('span', { class: 'timecode' }, '00:00:00:00')),
    h('div', { class: 'story-frame-picture' },
      picture(media.brand[photos.homeStory], `${site.ui.portraitOf} ${fullName}`, { sizes: '(max-width: 56rem) 80vw, 26rem' }),
      h('i', { class: 'story-frame-tint', 'aria-hidden': 'true' })),
    h('figcaption', { class: 'story-frame-bar' }, `${site.broadcast.photo} · ${fullName}`));
  const element = h('section', { class: 'home-section home-story' },
    h('div', { class: 'wrap home-story-grid' },
      h('div', { class: 'home-story-text' },
        kicker(site.sections.backstory),
        split('h2', 'home-title', site.story.title),
        site.story.paragraphs.map((text) => h('p', { 'data-fade': '' }, text))),
      frame));
  return { element, frame, counter };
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
    nodes: [front.element, ticker(), meet(), numbers(), storyPart.element, work.element, closing()],
    // Called once the page is in the document, so ScrollTrigger can measure it.
    mount: (view) => homeMotion(view, { hero: front.element, frame: storyPart.frame, counter: storyPart.counter, work }),
    destroy: () => { tv.destroy(); front.destroy(); },
  };
}
