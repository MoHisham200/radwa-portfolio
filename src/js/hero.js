// The front page: two columns like an old film's opening. Her words on the left, arriving
// one at a time; on the right an old television that opens from a thin line of light.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { smooth } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';
import { markWords, inkMarks } from './ink-mark.js';

const enter = (d) => ({ 'data-enter': 'rise', style: `--d:${d}` });

// One headline; "BREAKING NEWS:" takes the brand colour. Each word waits its turn.
function headline() {
  const cut = site.hero.headline.indexOf(':') + 1;
  let n = 0;
  const words = (text, cls) => text.trim().split(' ').map((word) => [h('span', { class: `hero-word ${cls}`, style: `--n:${n++}` }, word), ' ']);
  return h('h1', { class: 'display hero-title' },
    words(site.hero.headline.slice(0, cut), 'hero-flag'),
    words(site.hero.headline.slice(cut), ''));
}

export function hero(tv) {
  const watchButton = h('button', { type: 'button', class: 'hero-cta hero-cta-solid' }, site.hero.watch);
  const copy = h('div', { class: 'hero-copy' },
    h('p', { class: 'hero-kickers', ...enter(0) }, site.hero.kickers.map((line) => h('span', {}, line))),
    headline(),
    h('p', { class: 'hero-sub', ...enter(12) }, markWords(site.hero.subheadline, site.hero.mark)),
    h('div', { class: 'hero-actions', ...enter(14) },
      watchButton,
      h('a', { class: 'hero-cta hero-cta-line', href: '#work' }, site.hero.viewWork)));
  const element = h('section', { class: 'hero' },
    h('div', { class: 'wrap hero-grid' }, copy, tv.element));

  // "Keep watching" moves on to the next part of the page without changing the address.
  watchButton.addEventListener('click', () => {
    const next = element.nextElementSibling;
    if (next) smooth.to(next);
  });

  // The photographs start changing once the page has the stage and the set is open.
  let timer;
  let stopInk = () => {};
  const watch = new MutationObserver(() => {
    if (!element.classList.contains('on-stage')) return;
    watch.disconnect();
    // The rings draw once the sentence has risen into place.
    stopInk = inkMarks(copy, { delay: time.introStage });
    timer = setTimeout(tv.start, motionAllowed() ? time.introStage : 0);
  });
  watch.observe(element, { attributes: true, attributeFilter: ['class'] });

  return {
    element,
    destroy() {
      watch.disconnect();
      stopInk();
      clearTimeout(timer);
    },
  };
}
