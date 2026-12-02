// About page motion with GSAP ScrollTrigger: blocks rise in, headlines arrive word by word,
// the portrait floats a little, and the timeline's line draws itself as the page moves.
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { statCounters } from './numbers.js';
import { site } from '../data/site.js';
import { time } from './motion-tokens.js';
import { inkMarks } from './ink-mark.js';

export function aboutMotion(view, { frame, counter, line }) {
  if (!motionAllowed()) return () => {};
  // The arrow to the team's words and the ring on "Turkish" draw as they come into view; the words wait for the arrow.
  const stopInk = inkMarks(view);
  const lag = (time.inkArrow + time.inkHead) / 1000;
  const context = gsap.context(() => {
    view.querySelectorAll('[data-fade]').forEach((el) => gsap.from(el, { opacity: 0, y: 34, duration: el.closest('.fn-intro') ? time.teamText / 1000 : 1.15, delay: el.closest('.fn-intro') ? lag : 0, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    // The team photo: like a film frame coming into exposure, quietly.
    view.querySelectorAll('[data-exposure]').forEach((el) => gsap.from(el, { opacity: 0, scale: 0.965, y: 18, duration: time.teamPhoto / 1000, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));

    view.querySelectorAll('[data-split-words]').forEach((el) => gsap.from(el.querySelectorAll('.split-word'), { yPercent: 105, opacity: 0, duration: 1.05, ease: 'power3.out',
      stagger: { amount: Math.min(1.4, el.querySelectorAll('.split-word').length * 0.07) }, delay: el.closest('.fn-intro') ? lag : 0,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

    gsap.to(frame, { y: -36, ease: 'none', scrollTrigger: { trigger: frame, start: 'top 20%', end: 'bottom top', scrub: true,
      onUpdate: (self) => { counter.textContent = `${site.homePage.frame} ${String(1 + Math.round(self.progress * 239)).padStart(4, '0')}`; } } });

    // Each station lights up as the line reaches it.
    view.querySelectorAll('.ab-job').forEach((job) => ScrollTrigger.create({ trigger: job, start: 'top 70%',
      onEnter: () => job.classList.add('lit'), onLeaveBack: () => job.classList.remove('lit') }));
    statCounters(view);

    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: line, start: 'top 75%', end: 'bottom 65%', scrub: 0.6 } });
  }, view);

  const refresh = () => ScrollTrigger.refresh();
  const late = setTimeout(refresh, 1600);
  document.fonts?.ready.then(refresh);
  const off = () => { if (!motionAllowed()) cleanup(); };
  window.addEventListener('motionchange', off);
  function cleanup() {
    clearTimeout(late);
    window.removeEventListener('motionchange', off);
    stopInk();
    context.revert();
  }
  return cleanup;
}
