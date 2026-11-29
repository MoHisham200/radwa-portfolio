// Page transition: a cinematic letterbox. Two black bars close from the top and bottom
// (starting on the click's own frame), the new page is built behind them, then they open
// with a breath of film grain. About 1.2s in all. Only transform and opacity move.
// Timing: motion-tokens.js.
import { h } from './dom.js';
import { grainTile } from './intro.js';
import { time, ease } from './motion-tokens.js';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Safety net: if the browser holds back frames (hidden tab, overloaded device), timers still
// move the change along, so the visitor can never be left behind the cover.
const frames = () => Promise.race([new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))), pause(250)]);
const settled = (animations, expected) => Promise.race([Promise.allSettled(animations.map((a) => a.finished)), pause(expected + 400)]);

export function createTransition() {
  const bars = [h('i'), h('i')];
  const letterbox = h('div', { class: 'wipe wipe-letterbox' }, bars);
  const grain = h('div', { class: 'fx-grain' });
  grain.style.backgroundImage = `url(${grainTile()})`;
  const element = h('div', { class: 'transition', 'aria-hidden': 'true' }, letterbox, grain);

  const move = (el, keyframes, duration, easing, delay = 0) => el.animate(keyframes, { duration, delay, easing, fill: 'both' });
  const away = (i) => `translateY(${i ? 101 : -101}%)`;

  const variants = [
    { name: 'letterbox', node: letterbox,
      cover: () => {
        grain.animate([{ opacity: 0 }, { opacity: 0.08 }], { duration: time.pageCover, fill: 'forwards' });
        return bars.map((bar, i) => move(bar, [{ transform: away(i) }, { transform: 'translateY(0)' }], time.pageCover, ease.cover));
      },
      hold: () => {},
      reveal: () => bars.map((bar, i) => move(bar, [{ transform: 'translateY(0)' }, { transform: away(i) }], time.pageReveal, ease.inOut)) },
  ];

  let turn = 0;
  let run = 0;
  let active = false;
  let queued = null; // the newest change that has not been built yet
  let interrupt = null; // set only while the cover is leaving
  let stageMotion = [];

  const stop = () => {
    element.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    stageMotion.forEach((a) => a.cancel());
    stageMotion = [];
    variants.forEach((v) => v.node.classList.remove('on'));
    element.classList.remove('busy');
  };

  // The grain fades out as the bars open, and the new page settles into place.
  function flashback(target) {
    grain.animate([{ opacity: 0.08 }, { opacity: 0 }], { duration: time.pageReveal, easing: 'ease-out', fill: 'forwards' });
    stageMotion.push(target.animate([{ transform: 'translateY(18px)', opacity: 0.6 }, { transform: 'translateY(0)', opacity: 1 }], { duration: time.pageReveal + 140, easing: ease.out }));
  }

  // The page being left steps back, starting from wherever it is now.
  function stepBack(target, duration) {
    const { transform, opacity } = getComputedStyle(target);
    const away = target.animate([{ transform: transform === 'none' ? 'translateY(0)' : transform, opacity }, { transform: 'translateY(-14px)', opacity: 0.5 }], { duration, easing: ease.cover, fill: 'forwards' });
    stageMotion.forEach((a) => a.cancel());
    stageMotion = [away];
  }

  // One change from cover to reveal. Requests made meanwhile never restart it:
  // before the reveal they are built under the same cover; during the reveal the
  // cover turns round from where it is and closes again.
  async function sequence(target) {
    const mine = run;
    const variant = variants[turn % variants.length];
    turn += 1;
    element.classList.add('busy');    variant.node.classList.add('on');
    element.dataset.variant = variant.name;
    element.dataset.phase = 'cover';
    performance.mark('page-cover-start');
    // The old page steps back at the same moment.
    stepBack(target, time.pageCover);
    await settled(variant.cover(), time.pageCover);
    if (mine !== run) return;
    variant.hold();

    while (queued) {
      element.dataset.phase = 'hold';
      const built = performance.now();
      let latest;
      while (queued) {
        latest = queued;
        queued = null;
        latest.swap();
        stageMotion.forEach((a) => a.cancel());
        stageMotion = [];
        // Let the new page lay out and paint under the cover, then finish the beat.
        await frames();
        await pause(Math.max(0, time.pageHold - (performance.now() - built)));
        if (mine !== run) return;
      }
      element.dataset.phase = 'reveal';
      element.classList.remove('busy');
      const asked = new Promise((resolve) => { interrupt = resolve; });
      const leaving = variant.reveal();
      flashback(target);
      latest.onReveal?.();
      await Promise.race([settled(leaving, time.pageReveal), asked]);
      interrupt = null;
      if (mine !== run) return;
      if (queued) {
        element.dataset.phase = 'cover';
        element.classList.add('busy');
        const back = Math.max(...leaving.map((a) => Math.min(Number(a.currentTime) || 0, time.pageReveal)));
        leaving.forEach((a) => a.reverse());
        stepBack(target, Math.max(back, 1));
        await settled(leaving, back);
        if (mine !== run) return;
      }
    }
    element.dataset.phase = 'done';
    performance.mark('page-reveal-end');
    active = false;
    stop();
  }

  return {
    element,
    // swap() builds the new page while the screen is covered.
    play({ swap, target, onReveal }) {
      queued = { swap, onReveal };
      if (active) { interrupt?.(); return; }
      active = true;
      stop();
      sequence(target).catch((error) => {
        // Never leave the visitor behind the cover.
        active = false;
        stop();
        throw error;
      });
    },
    cancel() { run += 1; active = false; queued = null; interrupt = null; stop(); },
  };
}
