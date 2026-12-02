// Results, told as film chapters. For each case study: a dark title card, THE CHALLENGE,
// THE STRATEGY as numbered rows, THE APPROACH as a pull quote (when it has one), and THE RESULTS
// on a projection screen that opens a full-size viewer. A film-reel change sits between the two.
// Every word comes from src/data/results.js.
import { results as page } from '../../data/results.js';
import { media } from '../../data/media.js';
import { h } from '../dom.js';
import { picture } from '../parts.js';
import { lightbox } from '../lightbox.js';
import { markWords } from '../ink-mark.js';
import { resultsMotion } from '../results-motion.js';

const pad = (n) => String(n).padStart(2, '0');
// Titles arrive word by word; each word sits in a mask it rises out of.
const words = (tag, cls, text) => {
  // A lone "|" stays with the word before it, so it never starts a line.
  const parts = text.split(' ').reduce((list, word) => (word === '|' && list.length ? [...list.slice(0, -1), `${list.at(-1)} |`] : [...list, word]), []);
  return h(tag, { class: cls, 'data-split-words': '' }, parts.flatMap((word, i, all) => [
    h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
};
const kicker = (text) => h('h3', { class: 'rs-kicker', 'data-fade': '' }, text);

const titleCard = (c) =>
  h('section', { class: 'rs-dark rs-title' },
    h('div', { class: 'wrap' },
      h('p', { class: 'rs-label', 'data-fade': '' }, c.label),
      words('h2', 'rs-title-text', c.title),
      c.subtitle && h('p', { class: 'rs-subtitle', 'data-fade': '' }, c.subtitle)));

const challenge = (c) =>
  h('section', { class: 'rs-section rs-challenge' },
    h('div', { class: 'wrap' },
      kicker(page.sections.challenge),
      h('p', { class: 'rs-lead', 'data-fade': '' }, markWords(c.challenge, c.mark.challenge))));

const strategy = (c) =>
  h('section', { class: 'rs-section rs-strategy' },
    h('div', { class: 'wrap' },
      kicker(page.sections.strategy),
      h('p', { class: 'rs-intro', 'data-fade': '' }, c.strategyIntro),
      h('ol', { class: 'rs-steps' }, c.strategy.map((step, i) =>
        h('li', { class: 'rs-step' },
          h('span', { class: 'rs-no' }, pad(i + 1)),
          h('p', {}, h('strong', {}, step.name), ' ', step.text))))));

const approach = (c) => c.approach && h('section', { class: 'rs-section rs-approach' },
  h('div', { class: 'wrap' },
    kicker(page.sections.approach),
    h('blockquote', { class: 'rs-quote', 'data-fade': '' }, h('p', {}, markWords(c.approach, c.mark.approach)))));

// The dashboard on a projection screen; pressing it opens the full-size viewer.
function screen(c, image, open) {
  const button = h('button', { type: 'button', class: 'rs-screen', 'aria-label': `${page.screenLabel}: ${c.label}`, style: `--r:${image.w / image.h}` },
    picture(image, c.alt, { sizes: '(max-width: 72rem) 92vw, 70rem', draggable: 'false' }));
  button.addEventListener('click', () => open(button));
  return h('section', { class: 'rs-dark rs-results' },
    h('div', { class: 'wrap' },
      kicker(page.sections.results),
      h('div', { class: 'rs-projection' },
        h('span', { class: 'rs-glow', 'aria-hidden': 'true' }),
        button),
      c.results && h('p', { class: 'rs-result-line', 'data-fade': '' }, c.results)));
}

// Two rows of sprocket holes and a cue mark, like the change from one reel to the next.
const reelChange = () => h('div', { class: 'rs-change', 'aria-hidden': 'true' }, h('i'), h('b'), h('i'));

export function results() {
  const images = page.cases.map((c) => media.results[c.image]);
  const viewer = lightbox(images, (i) => page.cases[i].alt);
  const screens = [];
  const chapters = page.cases.flatMap((c, i) => {
    const part = screen(c, images[i], (from) => viewer.open(i, from));
    screens.push(part);
    return [i > 0 && reelChange(), titleCard(c), challenge(c), strategy(c), approach(c), part];
  });
  return {
    title: page.heading,
    description: page.meta,
    nodes: [
      h('header', { class: 'wrap rs-head' }, h('h1', { class: 'rs-heading' }, page.heading)),
      ...chapters.filter(Boolean),
      viewer.element,
    ],
    mount: (view) => resultsMotion(view, { screens }),
    destroy: viewer.destroy,
  };
}
