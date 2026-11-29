// Small building blocks shared by the pages.
import { site } from '../data/site.js';
import { projects } from '../data/projects.js';
import { media } from '../data/media.js';
import { covers } from './config.js';
import { h } from './dom.js';

export const fullName = `${site.client.firstName} ${site.client.lastName}`;
export const bySlug = (slug) => projects.find((p) => p.slug === slug);
export const storyNo = (p) => `${site.broadcast.story} ${String(p.order).padStart(2, '0')}`;
export const coverOf = (slug) => media.projects[slug].images[covers[slug] - 1];

// width/height reserve the exact ratio, so there is no layout shift and no cropping.
// srcset lets each screen download only the size it needs; "sizes" says how wide it is shown.
const SIZES = '(max-width: 40rem) 92vw, 30rem';
const srcset = (item) => (item.small?.length
  ? [...item.small.map((w) => `${item.src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`), `${item.src} ${item.w}w`].join(', ')
  : null);

export const picture = (item, alt, { sizes = SIZES, ...attrs } = {}) => {
  const set = srcset(item);
  // sizes and srcset must be in place before src, or the browser may fetch the large file first.
  return h('img', { sizes: set ? sizes : null, srcset: set, src: item.src, width: item.w, height: item.h, alt, loading: 'lazy', decoding: 'async', ...attrs });
};

export const label = (text) => h('p', { class: 'label' }, text);
export const split = (tag, cls, text) => h(tag, { class: cls, 'data-split': true }, text);

// Contact entries that exist. Instagram stays hidden while it is null.
export function contactLinks() {
  const { email, phone, whatsapp, linkedin, instagram } = site.contact;
  return [
    email && { key: 'email', name: site.ui.email, text: email, href: `mailto:${email}` },
    phone && { key: 'phone', name: site.ui.phone, text: phone.display, href: `tel:${phone.international}` },
    whatsapp && { key: 'whatsapp', name: site.ui.whatsapp, text: phone.display, href: whatsapp, external: true },
    linkedin && { key: 'linkedin', name: site.ui.linkedin, text: fullName, href: linkedin, external: true },
    instagram && { key: 'instagram', name: site.ui.instagram, text: fullName, href: instagram, external: true },
  ].filter(Boolean);
}
export const outside = (link) => (link.external ? { target: '_blank', rel: 'noopener' } : {});
