// REELS: a project's upright videos in one snapping viewer (vertical on wide screens, side by
// side on phones), plus one shared
// sound switch. The controls sit beside or under a screen, never on the picture.
import { site } from '../data/site.js';
import { h } from './dom.js';

const pad = (n) => String(n).padStart(2, '0');
const narrow = window.matchMedia('(max-width: 47.99rem)');
const motionOn = () => document.documentElement.classList.contains('motion');

// Every clip on the page starts muted. The switch turns sound on or off, and only one clip is
// ever heard: the one whose switch was pressed, otherwise the first one playing.
export function soundSwitch(root) {
  let muted = true;
  let chosen = null;
  const buttons = [];
  const apply = () => {
    const players = [...root()];
    const heard = chosen && !chosen.paused ? chosen : players.find((player) => !player.paused) ?? chosen;
    players.forEach((player) => { player.muted = muted || player !== heard; });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(!muted));
      button.textContent = muted ? site.social.soundOn : site.social.soundOff;
    });
  };
  const make = () => {
    const button = h('button', { type: 'button', class: 'pj-sound', 'aria-pressed': 'false' }, site.social.soundOn);
    button.addEventListener('click', () => {
      chosen = button.parentElement?.querySelector('video') ?? null;
      muted = !muted;
      apply();
    });
    buttons.push(button);
    return button;
  };
  // Called when any clip starts or stops, so the sound moves with the clip being watched.
  make.sync = apply;
  return make;
}
// sets: ready TV screens, in order.
export function reels(sets, projectName) {
  const slides = sets.map((set, i) => h('li', { class: 'reel-slide', 'data-index': i }, set));
  const track = h('ul', { class: 'reels-track', tabindex: '0', 'aria-label': `${projectName} ${site.social.reels}` }, slides);

  let index = 0;
  const position = h('p', { class: 'reels-position', 'aria-live': 'polite' });
  const arrow = (word, sign) => h('button', { type: 'button', class: 'car-arrow', 'aria-label': word }, sign);
  const up = arrow(site.social.previous, '↑');
  const down = arrow(site.social.next, '↓');
  // Phones run the reels sideways, so the arrows point that way too.
  const point = () => {
    up.textContent = narrow.matches ? '←' : '↑';
    down.textContent = narrow.matches ? '→' : '↓';
  };
  point();
  narrow.addEventListener('change', point);
  const show = (i) => {
    index = i;
    position.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
    up.disabled = i === 0;
    down.disabled = i === slides.length - 1;
  };
  const go = (i) => {
    const to = Math.max(0, Math.min(slides.length - 1, i));
    const where = narrow.matches ? { left: slides[to].offsetLeft - slides[0].offsetLeft } : { top: slides[to].offsetTop - slides[0].offsetTop };
    track.scrollTo({ ...where, behavior: motionOn() ? 'smooth' : 'instant' });
  };
  up.addEventListener('click', () => go(index - 1));
  down.addEventListener('click', () => go(index + 1));
  track.addEventListener('keydown', (event) => {
    const step = (narrow.matches ? { ArrowRight: 1, ArrowLeft: -1 } : { ArrowDown: 1, ArrowUp: -1 })[event.key];
    if (!step) return;
    event.preventDefault();
    go(index + step);
  });
  const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.6) show(Number(entry.target.dataset.index));
  }), { root: track, threshold: 0.6 });
  slides.forEach((slide) => seen.observe(slide));
  show(0);

  return h('div', { class: 'reels' },
    track,
    slides.length > 1 ? h('div', { class: 'car-bar' }, up, position, down) : null);
}
