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
  (figures embedded; the equations load MathJax from a CDN, so they need a connection). **Generated** from the `mobius`
  project's notebooks: edit them there and re-export, not here (see "Publishing the Python notebooks")
- `js/wiseWords.js` — the shared list of quotes that the homepage's rotating tagline cycles
  through (`js/rotateTagline.js`)
- `images/` — site images. Only `email_42.png`, `facebook_42.png` and `linkedin.png` are used by a page; the old travel
  photos in the same folder are not referenced by anything and are not published
- `reeds/` — a personal archive unrelated to the site itself; not linked from any page and not published
- `scripts/` — tooling for this project, not published (see "Scripts"). Not to be confused with `js/`, the site's
  own JavaScript, which is published
- `.deploy-filter` — the whitelist of what is published (see "Deployment")
- `README.md` — this file. It is **not** published (it is not in the whitelist)

## Notes

- No build tooling: edit the HTML/CSS/JS files directly and refresh.
- The Chemistry viewer's chapter content is served from published Google Docs, so it depends on
  those docs staying published at their current URLs.

## Scripts

Everything routine is a script in `scripts/`. None of them is published (the folder is not on the whitelist). Run them
from anywhere; each one finds the project by its own location, and each refuses to run if something looks wrong.

| Script | What it does |
|---|---|
| `scripts/deploy` | Preview what would change on the server. `scripts/deploy --publish` does it and verifies the result |
| `scripts/mount-web` | Mounts the NAS share as `/Volumes/web` (`deploy` calls it for you when needed) |
| `scripts/publish-notebooks` | Runs the `mobius` notebooks and installs them as HTML pages in `arithmetic/` (`--dry-run` to preview) |
| `scripts/clean-server` | Removes everything on the server that is not on the whitelist, after backing it up (`--run` to do it) |

## Deployment

### How the site reaches the internet

```
this folder ──rsync over SMB──▶ "web" share on the Synology NAS ──tunnel──▶ peterpotts.com
 (on the Mac)                    (DiskStation, at home)                       DNS: not the home IP (see below)
```

- **Files:** `scripts/deploy` copies the project folder with `rsync` to the `web` share of the Synology NAS
  (`DiskStation`). The Mac mounts it as `/Volumes/web`. That share is the web folder. Nothing is built or uploaded through
  GitHub: the GitHub repository is only a backup and version history of the sources, and pushing to it does not change
  the live site.
- **Git on the NAS plays no part.** The NAS keeps git repositories in `/var/services/homes/git` (reached with
  `ssh git@diskstation -p 8022`). On 11 December 2026 its `web` repository had not had a commit since January 2020 and had
  no hooks, and `www` was an empty folder; neither publishes anything. (Both may since have been deleted.)
- **Serving:** the NAS's web folder reaches the internet through a **tunnel**. *(Which tunnel or package, and how it is
  configured, is not recorded: see "Not recorded".)*
- **Name:** the domain is registered at Namecheap. On 11 December 2026 `peterpotts.com` resolved to `99.83.231.61`, not to
  the home connection's public IP (`135.180.131.18`), which is what you would expect behind a tunnel or CDN. So the home IP
  does not need to be kept in DNS (see "The DNS record").

### Publishing a change

On the home network, from this folder:

```
scripts/deploy              # preview: lists what would be copied or deleted; changes nothing
scripts/deploy --publish    # do it, then check that the server matches this folder byte for byte
```

Then check the live site, for example `https://peterpotts.com/arithmetic.html`, and back the sources up with
`git add -A && git commit -m "…" && git push origin main` (optional; it does not affect the live site).

What the script does for you: it mounts the share if needed (`scripts/mount-web`; if that fails, in Finder choose
**Go → Connect to Server… (⌘K)**, enter `smb://DiskStation.local`, log in, choose **web**); refuses to run unless the
share really holds the site; applies the whitelist; and stops by itself if a run would delete more than 100 files.

Reading the preview: it should name only files you changed. Lines that are just a directory (`./`, `arithmetic/`, …) are
normal noise: the SMB share does not keep directory timestamps. A `deleting` line is a file that is on the server, matches
the whitelist, and is no longer in this folder: check that you meant it.

The script is a wrapper around one command, which you can run by hand from this folder (add `-n` to preview):
`rsync -av --delete --filter='. .deploy-filter' ./ /Volumes/web/`

### What is published: `.deploy-filter`

**The rule: `/Volumes/web` holds only what is safe to show the public.** Everything on the share is served to the
internet, so nothing private goes there: no passwords or keys, no drafts, no personal files. The whitelist below is what
enforces this. A whitelist rule publishes everything it matches (a new `.html` file in the project root goes live on the
next publish), so **read the preview of `scripts/deploy` and check every new file in it before running `--publish`.**

The file is a **whitelist**. Rules are read top to bottom, the first match wins, and the last rule (`- *`) excludes
everything not listed, so a stray file dropped into this folder is never published by accident. It publishes:

- the pages and site icons in the project root (`/*.html`, `/*.png`, `/*.svg`);
- the folders `css/`, `js/`, `pdf-files/`, `chemistry/` and `arithmetic/`, with everything inside;
- the three icon images the pages use, from `images/`.

It does not publish `README.md`, `scripts/`, `.deploy-filter`, `.git`, `.idea`, `.claude`, `reeds/` or the unused travel
photos.

To publish something new (for example a new folder), add a rule for it to `.deploy-filter`, run the preview and check
that it is listed. A new page in the project root (`something.html`) needs no change. If a file is missing from the live
site, a missing whitelist rule is the first thing to suspect.

**Excluded files are protected on the server.** `deploy` never removes a file that the whitelist excludes, so something
that is on the server but not on the whitelist is left alone. `scripts/clean-server` is the deliberate way to remove such
files. **Never add `--delete-excluded` to the routine command.**

### Server cleanup

`scripts/clean-server` previews what is on the server but not on the whitelist, and says whether removing it is safe (every
file must also be in this folder or in git, apart from old `.git` and `.DS_Store` files). `scripts/clean-server --run` backs
the files up to `~/Documents/Backups/peterpotts-web-share-removed-<date-time>`, clears the macOS "immutable" flags that the
SMB share puts on read-only files, deletes them with a deletion limit, and verifies. Synology's own folders (`@eaDir`,
`#recycle`, …) are never touched. Run it with nothing to clean and it says so.

**Done once, on 11 December 2026.** The share now holds exactly the whitelisted files (46, byte-identical to this folder):

| Removed | Files | Why |
|---|---|---|
| `.git/` | 34 | a clone, last updated in January 2020, of the NAS repository `web` (the site's history up to 2020); nothing pulls into it and it is not how the site is published; in a web root it could expose the history if hidden folders were served. It was removed, restored by mistake, then removed again |
| `reeds/` | 225 | a personal archive that no page links to (still in this folder) |
| `images/` photos | 33 | travel photos from an earlier design that no page uses (still in this folder); only the three icons remain |
| `README.md` | 1 | an old copy that an earlier sync had published |
| `.DS_Store` | 2 | macOS folder metadata |
| `script/` | 2 | not junk but renamed: the site's JavaScript folder is now `js/` (the conventional name, and no clash with `scripts/`) |

A backup of those files is in `~/Documents/Backups/peterpotts-web-share-removed-2026-12-11`. Delete it when you are sure
nothing is missed.

### The DNS record

The domain is registered at Namecheap. On 11 December 2026 `peterpotts.com` resolved to `99.83.231.61`, not to the home
connection's public IP, so the home IP does not need to be kept in DNS and **nothing here updates DNS**.

There used to be a dynamic DNS script, `scripts/namecheap-ddns-update`, which wrote the home IP into Namecheap. It was deleted
on 11 December 2026 (with its `ddns-update` and `ddns-check` aliases) because DNS no longer points at the home IP. It is in
git history if it is ever needed (the commit before its removal). **Its password was once written in the old copy in the
personal `gist` repository on a work GitHub Enterprise server, so it is in that history.** Anyone with it can point
`peterpotts.com` at any address while Namecheap's dynamic DNS is enabled: set a new password, or switch dynamic DNS off, at
Namecheap (*Advanced DNS*, as far as I know), and delete `~/.namecheap-ddns-password` and `~/.last_ip` from the Mac.

### Not recorded (fill these in)

These live on the NAS, the router and at Namecheap, and are not written down anywhere on the Mac:

- **the tunnel:** what it is (a package on the NAS, or a service such as Cloudflare), how it is configured, and which
  folder of the NAS it serves (presumably the `web` share);
- which Namecheap DNS records are in use, and who answers for `99.83.231.61`;
- where the HTTPS certificate comes from and how it renews;
- how the NAS itself is backed up.

## Publishing the Python notebooks

The Exact Arithmetic page lists eight notebooks (`arithmetic/NN_name.html`). They are the Jupyter notebooks of the `mobius`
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

Then preview locally (`python3 -m http.server 8000` in this folder, open `http://localhost:8000/arithmetic.html`), run
`scripts/deploy`, `scripts/deploy --publish`, and commit.

Things to know: the equations are typeset by MathJax, loaded from a CDN, so the pages need an internet connection to show
maths. Each page embeds its figures, so a page is 0.5–1.3 MB. `export_site_pages.py` in `mobius` does the work: it executes
each notebook, keeps text, figures and Markdown, converts it with nbconvert, sets the title and adds the slim bar linking
back to the site and to the previous and next notebook.
