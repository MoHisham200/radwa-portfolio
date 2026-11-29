// Work page motion: cards rise in one after another, and the film strip drifts while a card
// is hovered or focused.
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';

// Shared with MORE STORIES: the film strip inside a hovered or focused card drifts.
export function stripDrift(grid) {
  // With a mouse or the keyboard the strip slides slowly to its last frame, then back.
  const slide = (event, on) => {
    const link = event.target.closest?.('.wk-card');
    if (!link || (event.relatedTarget && link.contains(event.relatedTarget))) return;
    const strip = link.querySelector('.wk-strip');
    const frames = link.querySelector('.wk-frames');
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const distance = on && motionAllowed() ? Math.max(0, frames.scrollWidth - strip.clientWidth) : 0;
    frames.style.transitionDuration = on ? `${Math.max(2.4, distance / 70)}s` : '1.2s';
    frames.style.transform = `translateX(${-distance}px)`;
  };
  const over = (event) => slide(event, true);
  const out = (event) => slide(event, false);
  ['pointerover', 'focusin'].forEach((type) => grid.addEventListener(type, over));
  ['pointerout', 'focusout'].forEach((type) => grid.addEventListener(type, out));
  return () => {
    ['pointerover', 'focusin'].forEach((type) => grid.removeEventListener(type, over));
    ['pointerout', 'focusout'].forEach((type) => grid.removeEventListener(type, out));
  };
}

export function workMotion(view, { grid, items }) {
  const context = gsap.context(() => {}, view);
  let entrance = [];

  if (motionAllowed()) {
    context.add(() => {
      gsap.set(items, { opacity: 0, y: 40 });
      entrance = ScrollTrigger.batch(items, {
        start: 'top 90%', once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', stagger: 0.16, overwrite: true });
          // Each strip opens from its middle, like a gate in a projector.
          gsap.fromTo(batch.map((item) => item.querySelector('.wk-strip')), { clipPath: 'inset(0% 50% 0% 50%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', stagger: 0.16, clearProps: 'clipPath' });
        },
      });
      view.querySelectorAll('[data-close]').forEach((el) => gsap.from(el, { opacity: 0, y: 34, duration: 1.2, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    });
  }

  // Any card still waiting for its entrance is shown as it is.
  const settle = () => {
    entrance.forEach((trigger) => trigger.kill());
    entrance = [];
    gsap.killTweensOf(items);
    gsap.set(items, { clearProps: 'all' });
  };

  const stopDrift = stripDrift(grid);

  const refresh = () => ScrollTrigger.refresh();
  const late = setTimeout(refresh, 1600);
  const off = () => { if (!motionAllowed()) settle(); };
  window.addEventListener('motionchange', off);

  return () => {
    clearTimeout(late);
    window.removeEventListener('motionchange', off);
    stopDrift();
    settle();
    context.revert();
  };
}
