// The site-wide cinematic layer: viewfinder cursor, magnetic buttons, film grain on black,
// a film-strip progress bar with a timecode, and scene slates with headline reveals.
// Everything moves only when motion is allowed; the cursor and magnets need a real mouse.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { grainTile } from './intro.js';

const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const pad = (n) => String(n).padStart(2, '0');
// Seconds and frames at 24 fps, as on an editing desk.
export const timecode = (seconds) => {
  const frames = Math.floor(seconds * 24);
  return `00:${pad(Math.floor(frames / 1440))}:${pad(Math.floor(frames / 24) % 60)}:${pad(frames % 24)}`;
};

const HOVER_TARGETS = 'a, button, [data-cursor], input, textarea';
const MAGNETS = '.hero-cta, .home-btn, .ab-btn, .pj-btn, .ct-btn, .nf-home, .wk-cta, .ft-rewind';

function cursor() {
  const element = h('div', { class: 'vf-cursor', 'aria-hidden': 'true' }, h('span', {}, h('i'), h('i'), h('i'), h('i')));
  document.body.append(element);
  const x = gsap.quickTo(element, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(element, 'y', { duration: 0.35, ease: 'power3' });
  let magnet = null;
  const release = () => {
    if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' });
    magnet = null;
  };
  document.addEventListener('pointermove', (event) => {
    const on = event.pointerType === 'mouse' && fine.matches && motionAllowed();
    element.classList.toggle('on', on);
    if (!on) { release(); return; }
    x(event.clientX);
    y(event.clientY);
    element.classList.toggle('over', Boolean(event.target.closest?.(HOVER_TARGETS)));
    element.classList.toggle('frame', Boolean(event.target.closest?.('img, video, [data-cursor]')));
    const button = event.target.closest?.(MAGNETS) ?? null;
    if (button !== magnet) release();
    if (button) {
      magnet = button;
      const box = button.getBoundingClientRect();
      gsap.to(button, { x: (event.clientX - box.left - box.width / 2) * 0.12, y: (event.clientY - box.top - box.height / 2) * 0.18, duration: 0.5, ease: 'power3.out' });
    }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { element.classList.remove('on'); release(); });
}

// A thin strip of film at the top fills as the page moves; the timecode follows it.
function progress() {
  const fill = h('i');
  const code = h('span', {}, timecode(0));
  const element = h('div', { class: 'film-progress', 'aria-hidden': 'true' }, h('b', {}, fill), code);
  document.body.append(element);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => {
    fill.style.transform = `scaleX(${self.progress})`;
    code.textContent = timecode(self.progress * 90);
    element.classList.toggle('moved', self.progress > 0.004);
  } });
}

export function initFx() {
  document.documentElement.style.setProperty('--grain', `url(${grainTile()})`);
  cursor();
  progress();
}

const HEADINGS = '.home-title, .ab-title, .ab-name, .pj-title, .pj-kicker, .wk-heading, .ct-title, .wk-close-title';

// Per page: a numbered slate above each section's heading, and the heading's reveal.
export function mountFx(view) {
  let scene = 0;
  const seen = new Set();
  const headings = [];
  view.querySelectorAll(HEADINGS).forEach((heading) => {
    const section = heading.closest('section, header');
    if (!section || seen.has(section)) return;
    seen.add(section);
    scene += 1;
    heading.before(h('p', { class: 'fx-slate', 'aria-hidden': 'true' }, `${site.broadcast.scene} ${pad(scene)} · ${site.broadcast.take} 1`));
    headings.push(heading);
  });
  if (!motionAllowed()) return () => {};
  const context = gsap.context(() => {
    headings.forEach((heading) => {
      const words = heading.querySelector('.split-word');
      const from = { letterSpacing: '0.07em' };
      const to = { letterSpacing: getComputedStyle(heading).letterSpacing, duration: 1.6, ease: 'power3.out', clearProps: 'letterSpacing,clipPath', scrollTrigger: { trigger: heading, start: 'top 90%', once: true } };
      // Headlines that already rise word by word keep that; the others wipe open.
      if (!words) { from.clipPath = 'inset(0 100% 0 0)'; to.clipPath = 'inset(0 0% 0 0)'; }
      gsap.fromTo(heading, from, to);
    });
    view.querySelectorAll('.fx-slate').forEach((slate) => gsap.from(slate, { opacity: 0, x: -18, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: slate, start: 'top 94%', once: true } }));
  }, view);
  const off = () => { if (!motionAllowed()) context.revert(); };
  window.addEventListener('motionchange', off);
  return () => {
    window.removeEventListener('motionchange', off);
    context.revert();
  };
}
