// Results page motion (GSAP ScrollTrigger, transform and opacity only): title cards open slowly,
// strategy rows arrive one after another, the projection screen lights up like a projector
// starting, and the reel change slides a little as the page moves. All off with reduced motion.
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';
import { inkMarks } from './ink-mark.js';

const seconds = (ms) => ms / 1000;

export function resultsMotion(view, { screens }) {
  const stopInk = inkMarks(view, { delay: 500 });
  if (!motionAllowed()) return stopInk;
  const context = gsap.context(() => {
    view.querySelectorAll('[data-fade]').forEach((el) => gsap.from(el, { opacity: 0, y: 34, duration: 1.15, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

    // Title cards: a slow, calm reveal.
    view.querySelectorAll('[data-split-words]').forEach((el) => gsap.from(el.querySelectorAll('.split-word'), { yPercent: 105, opacity: 0,
      duration: seconds(time.rsTitle), ease: 'power3.out',
      stagger: { amount: Math.min(1.6, el.querySelectorAll('.split-word').length * 0.12) },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    // Strategy rows, one after another.
    view.querySelectorAll('.rs-steps').forEach((list) => {
      const rows = list.querySelectorAll('.rs-step');
      gsap.set(rows, { opacity: 0, y: 28 });
      ScrollTrigger.batch(rows, { start: 'top 92%', once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: seconds(time.rsRow), ease: 'power2.out', stagger: seconds(time.rsStagger), overwrite: true }) });
    });

    // The projection screen: a short warm-up, then the picture holds at full light.
    screens.forEach((section) => {
      const frame = section.querySelector('.rs-screen');
      const glow = section.querySelector('.rs-glow');
      const on = seconds(time.rsProject);
      gsap.set(frame, { opacity: 0.12, scale: 0.97 });
      gsap.set(glow, { opacity: 0 });
      ScrollTrigger.create({ trigger: frame, start: 'top 82%', once: true,
        onEnter: () => {
          gsap.timeline()
            .to(frame, { opacity: 0.5, duration: on * 0.18, ease: 'power1.out' })
            .to(frame, { opacity: 0.32, duration: on * 0.12, ease: 'power1.inOut' })
            .to(frame, { opacity: 1, scale: 1, duration: on * 0.7, ease: 'power2.inOut' });
          gsap.to(glow, { opacity: 1, duration: on, ease: 'power2.inOut' });
        } });
    });

    // The reel change: the two rows of holes slide against each other.
    view.querySelectorAll('.rs-change').forEach((change) => change.querySelectorAll('i').forEach((row, i) => gsap.fromTo(row,
      { xPercent: i ? 12 : -12 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: change, start: 'top bottom', end: 'bottom 40%', scrub: true } })));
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
    stopInk();
  }
  return cleanup;
}
