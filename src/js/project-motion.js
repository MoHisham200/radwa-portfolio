// Project page motion with GSAP ScrollTrigger: the name arrives word by word, and each
// block, design and card rises in softly as it comes into view.
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { stripDrift } from './work-motion.js';

export function projectMotion(view, { cards }) {
  const stopDrift = stripDrift(cards);
  let context = null;
  if (motionAllowed()) {
    context = gsap.context(() => {
      view.querySelectorAll('[data-split-words]').forEach((el) => gsap.from(el.querySelectorAll('.split-word'), { yPercent: 105, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.15,
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      // Hidden first, then each batch rises as it comes into view.
      const blocks = view.querySelectorAll('[data-fade]');
      gsap.set(blocks, { opacity: 0 });
      ScrollTrigger.batch(blocks, {
        start: 'top 94%', once: true,
        onEnter: (batch) => gsap.fromTo(batch, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', stagger: 0.12, overwrite: true, clearProps: 'transform' }),
      });
    }, view);
  }

  // Pictures change the page's height as they load, so positions are measured again.
  const refresh = () => ScrollTrigger.refresh();
  const late = setTimeout(refresh, 1600);
  document.fonts?.ready.then(refresh);
  const off = () => { if (!motionAllowed()) { context?.revert(); context = null; } };
  window.addEventListener('motionchange', off);
  return () => {
    clearTimeout(late);
    window.removeEventListener('motionchange', off);
    stopDrift();
    context?.revert();
  };
}
