// THE NUMBERS, shared by Home and About: big light figures that count up, each with a
// frame counter under it.
import { site } from '../data/site.js';
import { stats } from '../data/stats.js';
import { h } from './dom.js';
import { gsap } from './smooth.js';
import { timecode } from './fx.js';

export const numbers = () =>
  h('div', { class: 'home-numbers' },
    h('p', { class: 'home-numbers-label', 'data-fade': '' }, site.sections.numbers),
    h('dl', { class: 'home-stats' }, stats.map((s) =>
      h('div', { 'data-fade': '' },
        h('dt', {}, s.label),
        h('dd', {}, h('span', { 'data-count': s.value }, s.value)),
        h('dd', { class: 'stat-code', 'aria-hidden': 'true' }, timecode(0))))));

// Called inside a page's gsap context: two seconds of film run as each figure arrives.
export function statCounters(view) {
  view.querySelectorAll('.stat-code').forEach((code, i) => {
    const reel = { at: 0 };
    gsap.to(reel, { at: 2 + i / 24, duration: 1.8, ease: 'power2.out', onUpdate: () => { code.textContent = timecode(reel.at); },
      scrollTrigger: { trigger: code, start: 'top 92%', once: true } });
  });
}
