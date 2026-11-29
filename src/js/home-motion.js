// Home page motion with GSAP ScrollTrigger: the hero drifts and fades as the page moves on,
// sections rise in, headlines arrive word by word, the story frame floats, and SELECTED WORK
// runs sideways while pinned (wide screens only; phones swipe the reel). Slow and even.
import { site } from '../data/site.js';
import { gsap, ScrollTrigger } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { timecode } from './fx.js';

export function homeMotion(view, { hero, frame, counter, work }) {
  if (!motionAllowed()) return () => {};
  let media;
  const context = gsap.context(() => {
    gsap.to(hero.querySelector('.hero-grid'), { yPercent: 12, opacity: 0.12, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

    view.querySelectorAll('[data-fade]').forEach((el) => gsap.from(el, { opacity: 0, y: 36, duration: 1.15, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    view.querySelectorAll('[data-split-words]').forEach((el) => gsap.from(el.querySelectorAll('.split-word'), { yPercent: 105, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true } }));

    // The photograph floats a little slower than the page; the frame counter runs with it.
    gsap.fromTo(frame, { y: 48 }, { y: -48, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true,
        onUpdate: (self) => { counter.textContent = `${site.homePage.frame} ${String(1 + Math.round(self.progress * 239)).padStart(4, '0')}`; } } });

    // Under each figure a counter runs two seconds of film as the number arrives.
    view.querySelectorAll('.stat-code').forEach((code, i) => {
      const reel = { at: 0 };
      gsap.to(reel, { at: 2 + i / 24, duration: 1.8, ease: 'power2.out', onUpdate: () => { code.textContent = timecode(reel.at); },
        scrollTrigger: { trigger: code, start: 'top 92%', once: true } });
    });
    view.querySelectorAll('[data-parallax]').forEach((el) => {
      const depth = Number(el.dataset.parallax);
      gsap.fromTo(el, { y: depth }, { y: -depth, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    view.querySelectorAll('.film-cut').forEach((splice) => {
      splice.querySelectorAll('i').forEach((half, i) => gsap.fromTo(half, { xPercent: i ? 14 : -14 }, { xPercent: 0, ease: 'none',
        scrollTrigger: { trigger: splice, start: 'top bottom', end: 'top 45%', scrub: true } }));
    });
    // Each scene's words open from a letterbox, like a cut to the next shot.
    view.querySelectorAll('.home-meet > .wrap, .home-closing > .wrap').forEach((shot) => gsap.fromTo(shot, { clipPath: 'inset(9% 0 9% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'none', clearProps: 'clipPath',
      scrollTrigger: { trigger: shot, start: 'top bottom', end: 'top 55%', scrub: true } }));

    media = gsap.matchMedia();
    media.add('(min-width: 56rem)', () => {
      work.element.classList.add('is-pinned');
      const distance = () => {
        const style = getComputedStyle(work.viewport);
        return Math.max(0, work.track.scrollWidth - work.viewport.clientWidth + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight));
      };
      gsap.to(work.track, { x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: work.element, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } });
      return () => work.element.classList.remove('is-pinned');
    });
  }, view);

  // Measure again once fonts and the page change have settled.
  const refresh = () => ScrollTrigger.refresh();
  const late = setTimeout(refresh, 1600);
  document.fonts?.ready.then(refresh);
  const off = () => { if (!motionAllowed()) cleanup(); };
  window.addEventListener('motionchange', off);
  function cleanup() {
    clearTimeout(late);
    window.removeEventListener('motionchange', off);
    media?.revert();
    context.revert();
  }
  return cleanup;
}
