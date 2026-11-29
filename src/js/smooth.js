// Smooth scrolling (Lenis) driven by the GSAP ticker, so ScrollTrigger and the scroll stay in step.
// With reduced motion or Pause motion the page scrolls natively and nothing here runs.
// Touch screens keep their own native scrolling (Lenis only smooths the mouse wheel).
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionAllowed } from './scroll.js';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

// Places that scroll on their own: the phone menu, dialogs and inner scrollers.
const prevent = (node) => Boolean(node.closest?.('dialog, .nav-list, .reels-track, [data-lenis-prevent]'));

function frame(time) {
  // The intro and the story viewer lock the page; Lenis waits while they are open.
  const locked = document.documentElement.style.overflow === 'hidden';
  if (locked && !lenis.isStopped) lenis.stop();
  else if (!locked && lenis.isStopped) lenis.start();
  lenis.raf(time * 1000);
}

function start() {
  if (lenis || !motionAllowed()) return;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, prevent });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(frame);
  gsap.ticker.lagSmoothing(0);
}

function stop() {
  if (!lenis) return;
  gsap.ticker.remove(frame);
  lenis.destroy();
  lenis = null;
}

window.addEventListener('motionchange', () => (motionAllowed() ? start() : stop()));

export const smooth = {
  start,
  // A new page always opens at the top, at once.
  toTop() {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  },
  // Back to the first frame, slowly, like a reel being rewound.
  rewind() {
    if (lenis) lenis.scrollTo(0, { duration: 2.2 });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  },
  // A slow, even glide to a part of the page.
  to(element) {
    if (lenis) lenis.scrollTo(element, { duration: 1.6, offset: -24 });
    else element.scrollIntoView({ behavior: 'instant', block: 'start' });
  },
};

export { gsap, ScrollTrigger };
