// Quick rules check, part of "npm run lint" (see CLAUDE.md, Quality rules):
// no Arabic in site files, no pure white, no addresses that break under a sub-folder,
// and every picture and video named in media.js exists in public/.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const problems = [];
const walk = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));

const files = [...walk('src'), ...walk('public'), 'index.html', '404.html']
  .filter((file) => ['.js', '.css', '.html', '.svg', '.json'].includes(extname(file)));
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFE]/.test(text)) problems.push(`${file}: Arabic character`);
  if (/#fff(fff)?\b|rgb\(\s*255[ ,]+255[ ,]+255|[:\s]white\s*[;}]/i.test(text)) problems.push(`${file}: pure white`);
  // Site-root addresses written in scripts are not rebased by the build.
  if (file.endsWith('.js') && /['"`]\/(img|video|fonts)\/[^'"`\s]*\.(webp|png|jpe?g|mp4|woff2)/.test(text)) problems.push(`${file}: address starts at "/" (use import.meta.env.BASE_URL)`);
}

const media = readFileSync('src/data/media.js', 'utf8');
let assets = 0;
for (const [, path, rest] of media.matchAll(/at\('([^']+)'\)([^}]*)\}/g)) {
  const widths = rest.match(/small: \[([^\]]*)\]/)?.[1].split(',').map((w) => w.trim()).filter(Boolean) ?? [];
  for (const file of [path, ...widths.map((w) => path.replace(/\.webp$/, `-${w}.webp`))]) {
    assets += 1;
    if (!existsSync(join('public', file))) problems.push(`media.js: missing public/${file}`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`site check: ${files.length} text files and ${assets} media files, no problems`);
