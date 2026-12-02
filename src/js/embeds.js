// TV sets: markup, channel static, play-while-visible videos and click-to-load embeds.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';

export const channelLabel = (n) => `${site.broadcast.channel} ${String(n).padStart(2, '0')}`;

export function tvSet({ shape = 'tall', channel, title, screen, control }) {
  return h('div', { class: `tv tv-${shape}` },
    h('div', { class: 'tv-top' },
      h('span', { class: 'tv-ch' }, channelLabel(channel)),
      h('span', { class: 'tv-rec' }, h('i', { 'aria-hidden': 'true' }), site.broadcast.rec)),
    h('div', { class: 'tv-screen' }, screen, h('canvas', { class: 'tv-static', width: 90, height: 160, 'aria-hidden': 'true' })),
    h('div', { class: 'tv-bottom' },
      h('span', { class: 'tv-title' }, title),
      control));
}

// A dim burst of noise at a low frame rate (no hard flashing).
export function staticBurst(canvas, midway, done, duration = time.staticBurst) {
  const total = Math.max(4, Math.round(duration / 70));
  const middle = Math.ceil(total * 0.55);
  if (!motionAllowed()) { midway?.(); done?.(); return; }
  const context = canvas.getContext('2d');
  const frame = context.createImageData(canvas.width, canvas.height);
  let count = 0;
  canvas.classList.add('on');
  const timer = setInterval(() => {
    for (let i = 0; i < frame.data.length; i += 4) {
      const v = 25 + Math.random() * 110;
      frame.data.set([v, v, v, 255], i);
    }
    context.putImageData(frame, 0, 0);
    count += 1;
    if (count === middle) midway?.();
    if (count >= total) {
      clearInterval(timer);
      canvas.classList.remove('on');
      done?.();
    }
  }, 70);
}

export function video(src, name) {
  const el = h('video', { src: `${src}#t=0.1`, loop: true, playsinline: true, preload: 'metadata', 'aria-label': name, disablepictureinpicture: true });
  el.muted = true;
  el.setAttribute('muted', '');
  return el;
}

// A self-hosted video on a TV with its own play/pause button on the cabinet.
// `logo` (the logo animation): the screen takes the video's own ratio, shows a poster, loads only when near.
export function videoTv(item, channel, name, { logo = false } = {}) {
  const player = video(item.src, name);
  if (logo) {
    player.setAttribute('poster', item.poster);
    player.setAttribute('preload', 'none');
    player.removeAttribute('src');
    player.src = item.src;
  }
  const button = h('button', { type: 'button', class: 'tv-btn', 'aria-label': `${site.ui.play} ${name}` }, site.ui.play);
  const sync = () => {
    const word = player.paused ? site.ui.play : site.ui.pause;
    button.textContent = word;
    button.setAttribute('aria-label', `${word} ${name}`);
  };
  player.addEventListener('play', sync);
  player.addEventListener('pause', sync);
  button.addEventListener('click', () => {
    // The visitor's choice wins over automatic play and pause.
    player.dataset.choice = player.paused ? 'play' : 'pause';
    if (player.paused) player.play().catch(() => {});
    else player.pause();
  });
  player.dataset.auto = 'true';
  const shape = logo ? 'logo' : item.w > item.h ? 'wide' : 'tall';
  const unit = h('div', { class: `tv-unit ${shape === 'wide' ? 'tv-unit-wide' : ''} ${logo ? 'tv-unit-logo' : ''}`, 'data-reveal': true },
    tvSet({ shape, channel, title: name, screen: player, control: button }));
  // Real pixel size and ratio of the file: the screen is never cropped and never shown larger than it is.
  if (logo) unit.style.cssText = `--logo-w:${item.w}; --logo-r:${item.w} / ${item.h}; --logo-k:${item.w / item.h}`;
  return unit;
}

const platforms = {
  instagram: {
    name: () => site.ui.instagram,
    embed: (url) => `${url.replace(/\/$/, '')}/embed`,
  },
  tiktok: {
    name: () => site.ui.tiktok,
    embed: (url) => `https://www.tiktok.com/embed/v2/${url.split('/video/')[1]}`,
  },
};

// Nothing is requested from Instagram or TikTok until the visitor presses play.
export function facadeTv(item, channel, name) {
  const platform = platforms[item.type];
  const text = `${site.ui.loadFrom} ${platform.name()}`;
  const facade = h('button', { type: 'button', class: 'facade', 'aria-label': `${text}: ${name}` },
    h('span', { class: 'facade-play', 'aria-hidden': 'true' }),
    h('strong', {}, name),
    h('span', {}, text));
  facade.addEventListener('click', () => {
    const frame = h('iframe', { src: platform.embed(item.url), title: `${platform.name()}: ${name}`, allow: 'autoplay; encrypted-media; fullscreen', loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' });
    facade.replaceWith(frame);
    frame.focus();
  });
  return h('div', { class: 'tv-unit', 'data-reveal': true },
    tvSet({ channel, title: name, screen: facade }),
    h('a', { class: 'tv-external', href: item.url, target: '_blank', rel: 'noopener' }, `${site.ui.watchOn} ${platform.name()} ↗`));
}

// Videos play only while on screen, and never on their own when motion is off.
export function watchVideos(root) {
  const visible = new Set();
  const update = (el) => {
    // With the browser's data saver on, nothing plays until the visitor asks.
    const wanted = el.dataset.choice ? el.dataset.choice === 'play' : motionAllowed() && !navigator.connection?.saveData;
    if (visible.has(el) && wanted && !document.hidden) el.play().catch(() => {});
    else el.pause();
  };
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
    update(entry.target);
  }), { threshold: 0.4 });
  root.querySelectorAll('video[data-auto]').forEach((el) => observer.observe(el));
  const refresh = () => root.querySelectorAll('video[data-auto]').forEach(update);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('motionchange', refresh);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', refresh);
    window.removeEventListener('motionchange', refresh);
    root.querySelectorAll('video').forEach((el) => el.pause());
  };
}
