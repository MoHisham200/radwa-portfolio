import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { site } from './src/data/site.js';
import { projects } from './src/data/projects.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Fills the static HTML from src/data, so titles and descriptions are written in one place.
// SITE_URL is the full public address (set by the deploy workflow). Social previews and the
// sitemap need it; without it they are left out.
function sitePages(siteUrl) {
  const name = `${site.client.firstName} ${site.client.lastName}`;
  const theme = readFileSync(here('./src/styles/tokens.css'), 'utf8').match(/--color-background:\s*(#[0-9a-f]{6})/i)[1];
  const routes = [...site.nav.map((item) => item.route), ...projects.map((p) => p.slug)];
  const values = {
    TITLE: site.hero.masthead,
    DESCRIPTION: `${site.hero.subheadline}. ${name}, ${site.client.title}.`,
    NAME: name,
    ROLE: site.client.title,
    EMAIL: site.contact.email,
    THEME: theme,
    STANDBY: site.broadcast.standBy,
    NOT_FOUND: site.sections.notFound,
    HOME: site.nav[0].label,
  };
  let base = '/';
  return {
    name: 'radwa-site-pages',
    configResolved(config) { base = config.base; },
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const filled = html
          .replace('%SITE_ROUTES%', JSON.stringify(routes))
          .replace(/%SITE_([A-Z_]+)%/g, (all, key) => (key in values ? escape(values[key]) : all));
        if (!context.path.endsWith('index.html')) return filled;
        const image = siteUrl ? `${siteUrl}og.jpg` : `${base}og.jpg`;
        const tags = [{ tag: 'meta', attrs: { property: 'og:image', content: image }, injectTo: 'head' }];
        if (siteUrl) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:url', content: siteUrl }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
          );
        }
        return { html: filled, tags };
      },
    },
    generateBundle() {
      // With a hash router the whole site is one address for search engines.
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}sitemap.xml\n` : ''}` });
      if (siteUrl) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${escape(siteUrl)}</loc></url>\n</urlset>\n` });
      }
    },
  };
}

// BASE_PATH sets the public base URL (needed for GitHub Pages, e.g. "/radwa-portfolio/").
// It can come from the shell or from a local .env file. Default: "/".
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ['BASE_', 'SITE_']) };
  const withSlash = (value) => (value.endsWith('/') ? value : `${value}/`);
  const base = withSlash(env.BASE_PATH || '/');
  const siteUrl = env.SITE_URL ? withSlash(env.SITE_URL) : null;

  return {
    base,
    plugins: [sitePages(siteUrl)],
    build: {
      rolldownOptions: { input: { main: here('./index.html'), notFound: here('./404.html') } },
    },
  };
});
