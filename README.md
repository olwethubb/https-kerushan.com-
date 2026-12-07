# Kerushan.com website

Static site: plain HTML, CSS and JavaScript.

Every page has its own address (show/, articles/<post>/ ...). `index.html` is the only page you edit;
after changing it (or `js/blog-posts.js` / `js/meta.js`), run

```
node tools/build-pages.js
```

It writes a copy of the page for every address (with its own title, description and share picture),
plus `404.html`, `sitemap.xml` and `robots.txt`. When the site moves to its own domain, change `SITE`
at the top of `tools/build-pages.js` and run it again. Share pictures live in `assets/share/`.

## Structure

```
index.html          all pages (home, show, articles, resources, about, coffee, book); the source for every generated page
js/router.js        real page addresses without reloading
js/meta.js          page titles, descriptions and share pictures
tools/build-pages.js  writes show/index.html, articles/<post>/index.html ..., sitemap.xml
css/style.css       all styles
js/main.js          page switching, mobile menu, testimonials slider
assets/images/      backgrounds, portraits, comic strips, torn-paper edges, book artwork
```

## Run locally

Open the folder in VS Code and use the Live Server extension (right-click `index.html` > Open with Live Server).
Double-clicking `index.html` no longer works for moving between pages: it needs a web server.

## Push to GitHub

```
git init
git add .
git commit -m "Kerushan.com website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

To publish it, turn on GitHub Pages (repo Settings > Pages > Deploy from branch `main`, folder `/root`), or connect the repo to Netlify.

## Still to fill in

- Instagram, Pinterest and LinkedIn links in the footer: search for `[INSTAGRAM URL]`, `[PINTEREST URL]`, `[LINKEDIN URL]`
- Live studio audience sign-up link on the Online show page: `[LIVE AUDIENCE SIGN-UP URL]`
- Blog category links on the Articles page: `[CATEGORY URL]`
- Second guest for episode S01 E02 on the Online show page

The logo, YouTube thumbnails, podcast cover and article images load from kerushan.com and YouTube.
