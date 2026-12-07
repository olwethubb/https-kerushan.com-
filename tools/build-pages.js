/* Writes a real page for every address on the site, so Google can find each one and shared
   links show the right title, description and picture.

   index.html is the only page you edit. After changing it (or js/blog-posts.js / js/meta.js), run:
       node tools/build-pages.js
   It writes show/index.html, articles/<slug>/index.html ..., 404.html, sitemap.xml and robots.txt.

   When the site moves to its own domain, change SITE below and run it again. */
const fs = require('fs'), path = require('path'), vm = require('vm');

const SITE = 'https://olwethubb.github.io/https-kerushan.com-/';
const ROOT = path.join(__dirname, '..');
const PER_PAGE = 5; // must match js/blog.js

// load the post list and the titles/descriptions exactly as the browser does
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['js/blog-posts.js', 'js/meta.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const POSTS = ctx.window.KG_POSTS, META = ctx.window.KG_META;

// every address
const routes = ['home', 'show', 'articles', 'resources', 'about', 'coffee', 'book', 'thanks', 'ai-briefing-for-boards', 'privacy-policy', 'data-privacy-centre'];
const pages = n => Math.ceil(n / PER_PAGE);
for (let i = 2; i <= pages(POSTS.length); i++) routes.push('articles/page/' + i);
const cats = [...new Set(POSTS.flatMap(p => p.cats))];
for (const c of cats) {
  const s = META.slug(c), n = POSTS.filter(p => p.cats.includes(c)).length;
  routes.push('articles/category/' + s);
  for (let i = 2; i <= pages(n); i++) routes.push('articles/category/' + s + '/page/' + i);
}
for (const p of POSTS) routes.push('articles/' + p.slug);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urlOf = r => SITE + (r === 'home' ? '' : r + '/');
const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function render(route, base) {
  const m = META.info(route);
  const img = fs.existsSync(path.join(ROOT, m.img)) ? SITE + m.img : SITE + 'assets/share/home.jpg';
  const seo = [
    '<link rel="canonical" href="' + urlOf(route) + '">',
    m.noindex ? '<meta name="robots" content="noindex">' : '',
    '<meta property="og:site_name" content="Kerushan.com">',
    '<meta property="og:type" content="' + (m.post ? 'article' : 'website') + '">',
    '<meta property="og:title" content="' + esc(m.title) + '">',
    '<meta property="og:description" content="' + esc(m.desc) + '">',
    '<meta property="og:url" content="' + urlOf(route) + '">',
    '<meta property="og:image" content="' + img + '">',
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    m.post ? '<meta property="article:published_time" content="' + m.post.date + '">' : ''
  ].filter(Boolean).join('\n');
  let s = template
    .replace(/<base href="[^"]*">/, '<base href="' + base + '">')
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(m.title) + '</title>')
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(m.desc) + '">')
    .replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, '<!-- seo -->\n' + seo + '\n<!-- /seo -->')
    .replace(/class="page on"/g, 'class="page"')
    .replace('class="page" id="p-' + m.page + '"', 'class="page on" id="p-' + m.page + '"');
  if (s === template && route !== 'home') throw new Error('nothing replaced for ' + route);
  return s;
}

let n = 0;
for (const r of routes) {
  const depth = r === 'home' ? 0 : r.split('/').length;
  const file = r === 'home' ? 'index.html' : r + '/index.html';
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), render(r, depth ? '../'.repeat(depth) : './'));
  n++;
}
// unknown addresses: GitHub Pages serves 404.html, which shows the home page
fs.writeFileSync(path.join(ROOT, '404.html'), render('home', new URL(SITE).pathname)
  .replace('<!-- seo -->', '<!-- seo -->\n<meta name="robots" content="noindex">'));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.filter(r => !META.info(r).noindex).map(r => {
    const p = META.info(r).post;
    return '  <url><loc>' + urlOf(r) + '</loc><lastmod>' + (p ? p.date : today) + '</lastmod></url>';
  }).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n');
console.log('Wrote ' + n + ' pages, 404.html, sitemap.xml and robots.txt for ' + SITE);
