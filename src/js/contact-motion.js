// Contact page motion with GSAP ScrollTrigger: the headline arrives word by word and the
// contact lines and form rise in softly.
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';

export function contactMotion(view) {
  if (!motionAllowed()) return () => {};
  const context = gsap.context(() => {
    view.querySelectorAll('[data-split-words]').forEach((el) => gsap.from(el.querySelectorAll('.split-word'), { yPercent: 105, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, delay: 0.2,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

    // Hidden first, then each batch rises as it comes into view.
    const blocks = view.querySelectorAll('[data-fade]');
    gsap.set(blocks, { opacity: 0 });
    ScrollTrigger.batch(blocks, {
      start: 'top 92%', once: true,
      onEnter: (batch) => gsap.fromTo(batch, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', stagger: 0.12, overwrite: true, clearProps: 'all' }),
    });
  }, view);

  const refresh = () => ScrollTrigger.refresh();
  const late = setTimeout(refresh, 1600);
  document.fonts?.ready.then(refresh);
  const off = () => { if (!motionAllowed()) cleanup(); };
  window.addEventListener('motionchange', off);
  function cleanup() {
    clearTimeout(late);
    window.removeEventListener('motionchange', off);
    context.revert();
  }
  return cleanup;
}
