// Opening titles, played on every load, styled like the head of an old film reel: focus
// chart, title card, countdown leader, scene slate, then the logo. Then a soft fade.
// Each scene dissolves in ON TOP of the previous one, which stays solid underneath,
// so there is never a cut or a dark gap. All timing comes from motion-tokens.js.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { fullName } from './parts.js';
import { logo } from './header.js';
import { motionAllowed } from './scroll.js';
import { staticBurst } from './embeds.js';
import { time, ease, introTotal } from './motion-tokens.js';

// A small neutral noise tile for the film grain, used by the intro and the hero television.
export function grainTile() {
  const canvas = h('canvas', { width: 160, height: 160 });
  const context = canvas.getContext('2d');
  const image = context.createImageData(160, 160);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.random() * 255;
    image.data.set([v, v, v, 255], i);
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function intro({ behind, onDone }) {
  const full = motionAllowed();
  const { broadcast } = site;
  const skip = h('button', { type: 'button', class: 'intro-skip' }, site.ui.skipIntro);
  const noise = h('canvas', { width: 160, height: 90, 'aria-hidden': 'true' });
  const shot = (name, ...children) => h('div', { class: `intro-shot shot-${name}`, 'data-scene': name, 'aria-hidden': name === 'live' ? null : 'true' }, ...children);

  const rings = [1, 2, 3].map(() => h('i', { class: 'chart-ring' }));
  const chart = shot('chart', h('div', { class: 'chart' }, rings, h('i', { class: 'chart-cross' })));
  const standby = shot('standby', h('p', {}, broadcast.standBy));
  const digits = [3, 2, 1].map((n) => h('b', {}, String(n)));
  const hand = h('i', { class: 'leader-hand' });
  const countdown = shot('count', h('div', { class: 'leader' }, hand, digits));
  const slate = shot('slate', h('p', { class: 'slate-card' },
    h('span', {}, `${broadcast.scene} 01`), h('span', {}, `${broadcast.take} 01`)));
  const logoImage = logo('dark', { class: 'intro-logo' });
  const lamp = h('p', { class: 'intro-air' }, h('i', { 'aria-hidden': 'true' }), broadcast.onAir);
  const name = h('p', { class: 'intro-name' }, fullName);
  const live = shot('live', logoImage, lamp, name);
  const flash = h('i', { class: 'intro-flash', 'aria-hidden': 'true' });
  const cue = h('i', { class: 'intro-cue', 'aria-hidden': 'true' });
  const grain = h('i', { class: 'intro-grain', 'aria-hidden': 'true' });
  grain.style.backgroundImage = `url(${grainTile()})`;

  const overlay = h('div', { class: `intro ${full ? 'run' : 'short'}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': broadcast.standBy },
    full ? [chart, standby, countdown, slate] : null, live, noise, grain, h('i', { class: 'intro-vignette', 'aria-hidden': 'true' }), flash, cue, skip);

  let finished = false;
  const timers = [];
  const finish = (reason) => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    document.removeEventListener('keydown', onKey);
    behind.forEach((el) => { el.inert = false; });
    document.documentElement.style.overflow = '';
    const hadFocus = overlay.contains(document.activeElement);
    overlay.classList.add('leaving');
    overlay.dataset.ended = reason;
    performance.mark('intro-lift');
    setTimeout(() => { overlay.remove(); performance.mark('intro-removed'); }, motionAllowed() ? time.introLift : 0);
    if (hadFocus) document.getElementById('main')?.focus({ preventScroll: true });
    onDone();
  };
  const onKey = (event) => { if (event.key === 'Escape') finish('escape'); };

  skip.addEventListener('click', () => finish('skip'));
  document.addEventListener('keydown', onKey);
  behind.forEach((el) => { el.inert = true; });
  document.documentElement.style.overflow = 'hidden';
  document.body.append(overlay);
  skip.focus({ preventScroll: true });

  if (!full) {
    performance.mark('intro-start');
    timers.push(setTimeout(() => finish('end'), time.introShort));
    return;
  }

  // Scene start times.
  const at = { chart: 0 };
  at.standby = at.chart + time.introBars;
  at.count = at.standby + time.introStandby;
  at.slate = at.count + time.introCountdown;
  at.live = at.slate + time.introClapper;
  overlay.dataset.plan = JSON.stringify({ ...at, end: introTotal() });

  const play = (el, frames, delay, duration, easing = ease.out) => el.animate(frames, { delay, duration, easing, fill: 'both' });
  const arrive = (el, start) => play(el, [{ opacity: 0 }, { opacity: 1 }], Math.max(0, start - time.introFade / 2), time.introFade, 'ease-in-out');
  // A slow push-in keeps every scene alive for its whole length.
  const push = (el, start, length) => play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], start, length, 'linear');
  const rise = (el, delay, duration = 520) => play(el, [{ opacity: 0, transform: 'translateY(.6rem)' }, { opacity: 1, transform: 'none' }], delay, duration);

  performance.mark('intro-start');
  // 1. Focus chart: the rings settle one after another.
  rings.forEach((ring, i) => play(ring, [{ opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'scale(1)' }], 120 + i * 220, 700));
  play(chart.querySelector('.chart-cross'), [{ opacity: 0 }, { opacity: 1 }], 80, 600);
  push(chart.firstChild, 0, time.introBars);
  // 2. PLEASE STAND BY, as a title card.
  arrive(standby, at.standby);
  rise(standby.querySelector('p'), at.standby + 80);
  push(standby, at.standby, time.introStandby);
  // 3. Countdown leader: 3, 2, 1, one sweep each.
  arrive(countdown, at.count);
  const beat = time.introCountdown / 3;
  digits.forEach((digit, i) => play(digit, [
    { opacity: 0, transform: 'scale(1.08)' }, { opacity: 1, transform: 'scale(1)', offset: 0.18 },
    { opacity: 1, transform: 'scale(.99)', offset: 0.82 }, { opacity: i === 2 ? 1 : 0, transform: 'scale(.97)' }], at.count + i * beat, beat, 'linear'));
  hand.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: at.count, duration: beat, iterations: 3, fill: 'both' });
  // 4. Scene slate, then a breath of static.
  arrive(slate, at.slate);
  push(slate, at.slate, time.introClapper);
  rise(slate.firstChild, at.slate + 60, 420);
  timers.push(setTimeout(() => staticBurst(noise, null, null, time.staticBurst), at.live - time.staticBurst + 60));
  // Changeover cue marks, top right, just before each new scene.
  [at.standby, at.count, at.slate, at.live].forEach((start) => cue.animate(
    [{ opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { opacity: 0.85, offset: 0.8 }, { opacity: 0 }], { delay: start - 420, duration: 170 }));
  // 5. The logo, ON AIR and her name.
  play(flash, [{ opacity: 0 }, { opacity: 0.16, offset: 0.3 }, { opacity: 0 }], at.live - 90, 420, 'ease-out');
  arrive(live, at.live);
  play(logoImage, [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'scale(1)' }], at.live + 60, 700);
  rise(lamp, at.live + 280);
  rise(name, at.live + 420);
  // 6. A soft fade into the front page while the masthead and the TV arrive.
  timers.push(setTimeout(() => finish('end'), introTotal()));
}
