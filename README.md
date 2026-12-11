# peterpotts.com

Peter Potts' personal website — plain HTML, CSS, and vanilla JavaScript, no build step or framework.

## Running locally

This is a static site, so any local web server works. For example:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Opening the HTML files directly from disk
(`file://`) also works for most pages, except the Chemistry section, which uses `import()` and
needs to be served over HTTP.

## Structure

- `index.html` — homepage, styled by `css/styleHome.css`
- `atheism.html`, `neurals.html`, `arithmetic.html`, `scala.html` — content pages, styled by
  `css/stylePages.css`
- `chemistry/` — a small book-style viewer with a switcher between Organic and Physical
  Chemistry, each backed by a chapter list in `chemistry/books/` that embeds published Google
  Docs
- `pdf-files/` — PDFs linked from the Exact Arithmetic, Neural Networks, and Scala Talks pages
- `arithmetic/` — the eight Python notebooks of the Exact Arithmetic page, executed and exported to self-contained HTML
  (figures embedded; the equations load MathJax from a CDN, so they need a connection). Generated from the `mobius`
  project's notebooks: edit them there and re-export, not here
- `script/wiseWords.js` — the shared list of quotes that the homepage's rotating tagline cycles
  through (`script/rotateTagline.js`)
- `images/` — site images
- `reeds/` — a personal archive unrelated to the site itself; not linked from any page

## Notes

- No build tooling: edit the HTML/CSS/JS files directly and refresh.
- The Chemistry viewer's chapter content is served from published Google Docs, so it depends on
  those docs staying published at their current URLs.
