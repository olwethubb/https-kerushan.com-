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
// pages that keep their old kerushan.com address: page name -> address (same as PUB in js/router.js)
const PUB = { show: 'online-show', resources: 'free-resources', coffee: 'coffee-and-goals', book: 'ageofagency' };
const pub = r => { const p = r.split('/'); if (PUB[p[0]]) p[0] = PUB[p[0]]; return p.join('/'); };
const urlOf = r => SITE + (r === 'home' ? '' : pub(r) + '/');
const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function render(route, base) {
  const m = META.info(route);
  const img = fs.existsSync(path.join(ROOT, m.img)) ? SITE + m.img : SITE + 'assets/share/home.jpg';
  const seo = [
    route === 'notfound' ? '' : '<link rel="canonical" href="' + urlOf(route) + '">',
    m.noindex ? '<meta name="robots" content="noindex">' : '',
    '<meta property="og:site_name" content="Kerushan.com">',
    '<meta property="og:type" content="' + (m.post ? 'article' : 'website') + '">',
    '<meta property="og:title" content="' + esc(m.title) + '">',
    '<meta property="og:description" content="' + esc(m.desc) + '">',
    route === 'notfound' ? '' : '<meta property="og:url" content="' + urlOf(route) + '">',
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
  if (route === 'articles' || route.startsWith('articles/')) s = articlesHtml(s, route, m);
  return s;
}

/* Article pages: put the real text/cards in the HTML (same markup js/blog.js draws), so Google
   reads them without running JavaScript. blog.js redraws the same thing when the page opens. */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fd = d => { const a = d.split('-'); return MONTHS[+a[1] - 1] + ' ' + (+a[2]) + ', ' + a[0]; };
function articlesHtml(s, route, m) {
  let inner;
  if (m.post) {
    const p = m.post;
    inner = '<a class="bback" href="articles/">← All articles</a>' +
      '<article class="bpost"><p class="meta"><a class="cat" href="articles/category/' + META.slug(p.cats[0]) + '/">' + esc(p.cats[0]) + '</a> · ' + fd(p.date) + '</p>' +
      '<h1 class="bt">' + esc(p.title) + '</h1><img class="bhero" src="' + p.img + '" alt=""><div class="body">' + p.html + '</div></article>' +
      '<a class="bback" href="articles/">← All articles</a>';
    s = s.replace('<h1 class="hx">Articles</h1>', '<p class="hx">Articles</p>');
  } else {
    let parts = route.split('/').slice(1), items = POSTS, base = 'articles', label = '', pg = 1;
    if (parts[0] === 'category') {
      items = POSTS.filter(p => p.cats.some(c => META.slug(c) === parts[1]));
      label = items[0].cats.find(c => META.slug(c) === parts[1]);
      base = 'articles/category/' + parts[1]; parts = parts.slice(2);
    }
    if (parts[0] === 'page') pg = +parts[1];
    const n = pages(items.length), link = i => base + (i > 1 ? '/page/' + i : '') + '/';
    const card = p => '<a class="bcard" href="articles/' + p.slug + '/"><span class="im"><img src="' + p.img + '" alt="" loading="lazy"></span>' +
      '<span class="tx"><span class="meta"><span class="cat">' + esc(p.cats[0]) + '</span> · ' + fd(p.date) + '</span>' +
      '<span class="bt">' + esc(p.title) + '</span><span class="ex">' + esc(p.excerpt) + '</span></span></a>';
    let pager = '';
    if (n > 1) {
      pager = '<nav class="bpager" aria-label="Pagination">' +
        (pg > 1 ? '<a class="pv" href="' + link(pg - 1) + '">← Previous</a>' : '<span class="pv off" aria-hidden="true">← Previous</span>');
      for (let i = 1; i <= n; i++) pager += i === pg ? '<span class="n on" aria-current="page">' + i + '</span>' : '<a class="n" href="' + link(i) + '" aria-label="Page ' + i + '">' + i + '</a>';
      pager += (pg < n ? '<a class="nx" href="' + link(pg + 1) + '">Next →</a>' : '<span class="nx off" aria-hidden="true">Next →</span>') + '</nav>';
    }
    inner = (label ? '<p class="bfilter">Category: <b>' + esc(label) + '</b><a href="articles/">Show all articles</a></p>' : '') +
      '<div class="bgrid">' + items.slice((pg - 1) * PER_PAGE, pg * PER_PAGE).map(card).join('') + '</div>' + pager;
  }
  if (!s.includes('<div id="blog"></div>')) throw new Error('no #blog for ' + route);
  return s.replace('<div id="blog"></div>', () => '<div id="blog">' + inner + '</div>');
}

let n = 0;
for (const r of routes) {
  const depth = r === 'home' ? 0 : r.split('/').length;
  const file = r === 'home' ? 'index.html' : pub(r) + '/index.html';
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), render(r, depth ? '../'.repeat(depth) : './'));
  n++;
}
// old addresses (old kerushan.com, and this site before the rename) forward to the new ones
const MOVED = { show: 'show', resources: 'resources', coffee: 'coffee', book: 'book', blog: 'articles',
  'coffee-and-goals-thank-you': 'thanks',
  // old kerushan.com campaign pages (finished giveaways, launches, webinars, old forms)
  'age-of-agency-book-updates': 'book', 'sign-up-for-age-of-agency-book-updates': 'book', 'ageofagency-landingi-page': 'book',
  'age-of-agency-giveaway': 'book', 'k-com-age-of-agency-giveaway': 'book', 'k-com-age-of-agency-giveaway-2': 'book',
  'register-for-age-of-agency-book-launch': 'book', 'age-of-agency-book-launch-registration-page': 'book',
  'age-of-agency-jhb-book-launch-registration-page': 'book', 'save-the-date': 'book', 'success-kg-book-release': 'book',
  '5-ai-pitfalls-that-kill-business-impact-guide': 'resources', '5-ai-pitfalls-that-kill-business-impact-thank-you': 'resources',
  '5-ai-pitfalls-that-kill-business-impact': 'resources', 'k-com-tofu-5-ai-uses-to-avoid': 'resources', '5-ai-uses-to-avoid-thank-you': 'resources',
  'ai-for-small-business-webinar': 'ai-briefing-for-boards', 'ai-for-small-business-thank-you': 'ai-briefing-for-boards',
  'thank-you-for-requesting-a-call': 'ai-briefing-for-boards', 'explore-the-power-of-ai-today': 'ai-briefing-for-boards',
  'inner-circle-for-it': 'home', 'usp-ebook': 'resources', 'webinar-feedback': 'home',
  'sign-up-to-blog-updates': 'articles', 'succes_subscription': 'home' };
for (const c of cats) MOVED['category/' + META.slug(c)] = 'articles/category/' + META.slug(c);
for (const p of POSTS) MOVED[p.slug] = 'articles/' + p.slug;
let moved = 0;
for (const [from, to] of Object.entries(MOVED)) {
  const url = urlOf(to), rel = '../'.repeat(from.split('/').length) + (to === 'home' ? '' : pub(to) + '/');
  fs.mkdirSync(path.join(ROOT, from), { recursive: true });
  fs.writeFileSync(path.join(ROOT, from, 'index.html'),
    '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Page moved</title>' +
    '<meta name="robots" content="noindex"><link rel="canonical" href="' + url + '">' +
    '<script>location.replace(' + JSON.stringify(rel) + '+location.search+location.hash)</script>' +
    '<meta http-equiv="refresh" content="0; url=' + rel + '">' +
    '</head><body><p>This page has moved: <a href="' + rel + '">' + url + '</a></p></body></html>\n');
  moved++;
}

// unknown addresses: GitHub Pages serves 404.html, which shows the "page not found" page
fs.writeFileSync(path.join(ROOT, '404.html'), render('notfound', new URL(SITE).pathname));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.filter(r => !META.info(r).noindex).map(r => {
    const p = META.info(r).post;
    return '  <url><loc>' + urlOf(r) + '</loc><lastmod>' + (p ? p.date : today) + '</lastmod></url>';
  }).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n');
console.log('Wrote ' + n + ' pages, ' + moved + ' forwarding pages, 404.html, sitemap.xml and robots.txt for ' + SITE);
