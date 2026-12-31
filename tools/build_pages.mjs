import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const config = JSON.parse(await readFile('site.config.json', 'utf8'));
const site = config.url.replace(/\/$/, '');
const template = await readFile('dist/index.html', 'utf8');

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { elements } = await vite.ssrLoadModule('/src/data/elements.ts');
const { stories } = await vite.ssrLoadModule('/src/data/stories.ts');
const { background } = await vite.ssrLoadModule('/src/data/background.ts');
await vite.close();

const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const getPath = (element) => `/${element.name.toLowerCase()}/`;

function shorten(text, length) {
  if (text.length <= length) {
    return text;
  }
  return `${text.slice(0, text.lastIndexOf(' ', length - 1))}…`;
}

function makePage({ path, title, description, image, body, data }) {
  const head = `<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${site}${path}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escape(config.name)}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${site}${path}" />
    <meta property="og:image" content="${site}${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
  return template
    .replace(/<title>.*?<\/title>/, () => head)
    .replace(/\s*<meta name="claude:search".*?\/>/, '')
    .replace('<div id="root"></div>', () => `<div id="root"><div class="static">${body}</div></div>`);
}

const allLinks = `<ul>${elements.map((element) => `<li><a href="${getPath(element)}">${element.name}</a></li>`).join('')}</ul>`;

await writeFile(
  'dist/index.html',
  makePage({
    path: '/',
    title: `${config.name} - Interactive 3D periodic table`,
    description: config.description,
    image: '/previews/table.jpg',
    body: `<h1>${config.name}</h1><p>${escape(config.description)}</p>${allLinks}`,
    data: { '@context': 'https://schema.org', '@type': 'WebSite', name: config.name, url: `${site}/`, description: config.description, author: { '@type': 'Person', name: 'Elif Akpinar' } },
  }),
);

for (const element of elements) {
  const [use, fact] = stories[element.symbol];
  const [name, origin, nature] = background[element.symbol];
  const previous = elements[element.number - 2];
  const next = elements[element.number];
  const path = getPath(element);
  const page = makePage({
    path,
    title: `${element.name} (${element.symbol}) facts and 3D model`,
    description: shorten(`${use} ${fact}`, 155),
    image: `/previews/${element.name.toLowerCase()}.jpg`,
    body: `<p><a href="/">Periodic table</a></p><h1>${element.name} (${element.symbol})</h1><p>${element.name} has the atomic number ${element.number} and an atomic mass of ${element.atomicMass} u.</p><p>${escape(use)}</p><p>${escape(fact)}</p><h2>Discovery and name</h2><p>${escape(name)}</p><h2>Where it comes from</h2><p>${escape(origin)}</p><h2>In nature and in us</h2><p>${escape(nature)}</p><p>${previous ? `<a href="${getPath(previous)}">${previous.name}</a> ` : ''}${next ? `<a href="${getPath(next)}">${next.name}</a>` : ''}</p>`,
    data: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: `${element.name} (${element.symbol})`,
      url: `${site}${path}`,
      image: `${site}/previews/${element.name.toLowerCase()}.jpg`,
      learningResourceType: 'Interactive 3D model',
      about: { '@type': 'Thing', name: element.name, sameAs: element.source },
      isPartOf: { '@type': 'WebSite', name: config.name, url: `${site}/` },
      author: { '@type': 'Person', name: 'Elif Akpinar' },
      isAccessibleForFree: true,
      inLanguage: 'en',
    },
  });
  await mkdir(`dist${path}`, { recursive: true });
  await writeFile(`dist${path}index.html`, page);
}

await writeFile(
  'dist/404.html',
  template.replace(/<script type="module".*?<\/script>/, '').replace('<div id="root"></div>', `<div class="static is-now"><h1>This page does not exist.</h1><p><a href="/">Go to the periodic table</a></p></div>`).replace('</head>', '<meta name="robots" content="noindex" /></head>'),
);

const addresses = ['/', ...elements.map(getPath)];
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
await writeFile('dist/_headers', `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/sw.js\n  Cache-Control: no-cache\n`);

const files = ['/'];
for (const folder of ['assets', 'fonts', 'paper', 'surfaces']) {
  for (const file of await readdir(`dist/${folder}`)) {
    if (!file.endsWith('.txt')) {
      files.push(`/${folder}/${file}`);
    }
  }
}
files.push('/logo.svg');
const hash = createHash('sha256');
for (const file of files) {
  hash.update(await readFile(file === '/' ? 'dist/index.html' : `dist${file}`));
}
const worker = await readFile('tools/sw.template.js', 'utf8');
await writeFile('dist/sw.js', worker.replace("'__VERSION__'", `'${hash.digest('hex').slice(0, 12)}'`).replace('[/* files */]', JSON.stringify(files)));

console.log(`${elements.length} element pages, sitemap and offline file for ${site}`);
