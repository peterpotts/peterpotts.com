# peterpotts.com

[![Netlify Status](https://api.netlify.com/api/v1/badges/57394d11-6322-404f-973a-b743e4e9bebc/deploy-status)](https://app.netlify.com/projects/transcendent-cranachan-ff9410/deploys)

Peter Potts' personal website — plain HTML, CSS, and vanilla JavaScript, no build step or framework.

## Running locally

This is a static site, so any local web server works. For example:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Opening the HTML files directly from disk
(`file://`) also works for most pages, except the Chemistry section, which uses `import()` and
needs to be served over HTTP.

## Publishing

```
git push origin main ──▶ GitHub repository ──▶ Netlify (builds and serves the site) ◀── Namecheap DNS for peterpotts.com
```

The live site is hosted on **Netlify**, which deploys this repository whenever `main` is pushed: there is no build step.
The Netlify project is `transcendent-cranachan-ff9410`; manage it, and see its deploys, at
[app.netlify.com/projects/transcendent-cranachan-ff9410](https://app.netlify.com/projects/transcendent-cranachan-ff9410/overview).
The domain is registered at Namecheap, which also runs its DNS (nameservers `dns1.registrar-servers.com` and
`dns2.registrar-servers.com`); the domain's record points at Netlify. Netlify provides HTTPS.

```
git add -A && git commit -m "…" && git push origin main
```

**Everything committed to this repository is public**, on GitHub and on the site, so commit nothing private. Netlify
serves the folder its site settings name (*Site configuration → Build & deploy* in the Netlify dashboard); if that is the
repository root, every file in the repository can be fetched from the site.

## Structure

- `index.html` — homepage, styled by `css/styleHome.css`
- `atheism.html`, `neurals.html`, `arithmetic.html`, `scala.html` — content pages, styled by
  `css/stylePages.css`
- `chemistry/` — a small book-style viewer with a switcher between Organic and Physical
  Chemistry, each backed by a chapter list in `chemistry/books/` that embeds published Google
  Docs
- `pdf-files/` — PDFs linked from the Exact Arithmetic, Neural Networks, and Scala Talks pages
- `arithmetic/` — the fifteen Python notebooks of the Exact Arithmetic page, executed and exported to self-contained HTML
  (figures embedded; the equations load MathJax from a CDN, so they need a connection). **Generated** from the `mobius`
  project's notebooks: edit them there and re-export, not here (see "Publishing the Python notebooks")
- `js/wiseWords.js` — the shared list of quotes that the homepage's rotating tagline cycles
  through (`js/rotateTagline.js`)
- `images/` — the icons the pages use (`email_42.png`, `facebook_42.png`, `linkedin.png`) and `portrait.jpg`,
  the home page portrait
- `photos.html` — the Photos page: a gallery of main trips, with a viewer (`js/photos.js`, `css/stylePhotos.css`).
  **Generated** by `scripts/build-photos` from `scripts/photos.json` (sections, source files, captions). The web copies
  in `images/photos/<trip>/NN.jpg` (viewer, up to 1400 px) and `thumbs/NN.jpg` (up to 420 px) are re-encoded from the
  originals with all EXIF and GPS data removed; keep it that way, since everything committed is public
- `reeds/` — Old Reedonians of 1984: the school year's WhatsApp group, as a chat page and a photo and video gallery,
  linked from the navigation. `chat.txt` and `media/` are the WhatsApp export; `index.html`, `chat.html`, `gallery.html`
  and `media/thumbs/` are **generated** by `scripts/build-reeds` (see "Updating Old Reedonians")
- `scripts/publish-notebooks` — exports the notebooks into `arithmetic/` (see "Publishing the Python notebooks")
- `scripts/build-reeds` — builds the pages of `reeds/` from the WhatsApp export
- `css/styleReeds.css` — the style of the `reeds/` pages, on top of `css/stylePages.css`

## Notes

- No build tooling: edit the HTML/CSS/JS files directly and refresh.
- The Chemistry viewer's chapter content is served from published Google Docs, so it depends on
  those docs staying published at their current URLs.

## Publishing the Python notebooks

The Exact Arithmetic page lists fifteen notebooks (`arithmetic/NN_name.html`). They are the Jupyter notebooks of the `mobius`
project (`~/Documents/Projects/mobius/notebooks`), executed and exported to HTML. **Edit the notebooks in `mobius`,
never the pages here:** the next export overwrites them.

### Creating or changing a notebook

1. Work in the `mobius` project with its virtual environment:

   ```
   cd ~/Documents/Projects/mobius
   source venv/bin/activate
   jupyter lab notebooks
   ```

2. Name a new notebook `NN_short_name.ipynb`, where `NN` is its place in the series. The page order, the "previous" and
   "next" links and the page title (taken from the first heading) all come from this. Start the notebook with a
   markdown cell whose first line is `# NN — Title`.

3. Write it so that it **runs top to bottom as plain Python**, because the exporter runs the cells in one process
   without a Jupyter kernel:
   - show figures with `plt.show()`;
   - show typeset text or LaTeX with `IPython.display.display(Markdown("…$$…$$"))` (matplotlib's own maths cannot draw
     matrices, but LaTeX in Markdown can);
   - do not use magics (`%timeit`), shell escapes (`!ls`) or widgets.

4. Commit the notebook **without outputs** (the project convention): `python scripts/strip_notebook.py --stage
   notebooks/NN_*.ipynb` in `mobius`. Outputs are created again at export time.

### Exporting, listing and publishing

```
scripts/publish-notebooks             # about two minutes: runs every notebook, installs the pages in arithmetic/
scripts/publish-notebooks --dry-run   # same, but only shows what would change
```

It also checks that `arithmetic.html` links every page and nothing that no longer exists, and tells you what to fix.
`arithmetic.html` lists the notebooks by hand, in the "Python Notebooks" section. For a new notebook add an entry like this
(and update the count in the paragraph above the list):

```html
<li><a href="arithmetic/09_new_notebook.html">09 &mdash; Title of the notebook</a>
   <p>One or two sentences on what it covers.</p>
</li>
```

Then preview locally (`python3 -m http.server 8000` in this folder, open `http://localhost:8000/arithmetic.html`),
commit, and push (see "Publishing").

Things to know: the equations are typeset by MathJax, loaded from a CDN, so the pages need an internet connection to show
maths. Each page embeds its figures, so a page is 0.5–1.3 MB. `export_site_pages.py` in `mobius` does the work: it executes
each notebook, keeps text, figures and Markdown, converts it with nbconvert, sets the title and adds the slim bar linking
back to the site and to the previous and next notebook.

## Updating Old Reedonians

The `reeds/` pages are built from a WhatsApp export. To refresh them with a newer export:

1. In WhatsApp open the group, choose *Export chat → Attach media*, and unzip it.
2. Put the text file at `reeds/chat.txt` and the photos and videos in `reeds/media/`.
3. Build the pages (the script needs Pillow, which the `mobius` project's virtual environment has):

   ```
   ~/Documents/Projects/mobius/venv/bin/python scripts/build-reeds
   ```

It writes `reeds/index.html`, `reeds/chat.html` and `reeds/gallery.html`, plus a small thumbnail of each photo in
`reeds/media/thumbs/`, so the pages load quickly and open the full-size photo on a click. The chat is grouped by day and has
a search box; the gallery has a full-screen viewer (arrow keys, swipe, Escape). Phone numbers are shown with all but their last
two digits hidden; `chat.txt` itself is not changed. The pages carry `noindex`, which asks search engines not to list them. Do not edit the generated files: change `scripts/build-reeds` or
`css/styleReeds.css` and build again. Then commit and push.
