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
- `scripts/` — tooling for this project, not published: `deploy` (publishes the site, see "Deployment") and
  `namecheap-ddns-update` (keeps the DNS record current, see "The DNS record"). Not to be confused with `js/`, the
  site's own JavaScript, which is published
- `.deploy-filter` — the whitelist of what is published (see "Deployment")
- `README.md` — this file. It is **not** published (it is not in the whitelist)

## Notes

- No build tooling: edit the HTML/CSS/JS files directly and refresh.
- The Chemistry viewer's chapter content is served from published Google Docs, so it depends on
  those docs staying published at their current URLs.

## Deployment

### How the site reaches the internet

```
this folder ──rsync over SMB──▶ "web" share on the Synology NAS ──web server on the NAS──▶ peterpotts.com
 (on the Mac)                    (DiskStation, at home)                                     DNS: Namecheap → home IP
```

- **Files:** the project folder is copied with `rsync` to the `web` share of the Synology NAS (`DiskStation`). The Mac
  mounts it as `/Volumes/web`. Nothing is built or uploaded through GitHub: the GitHub repository is only a backup and
  version history of the sources. Pushing to it does not change the live site.
- **Serving:** the NAS serves that share as the site. *(Not recorded anywhere I could find: which web server package it
  is, and how the router forwards ports 80/443 to the NAS. See "Not recorded".)*
- **Name:** the domain is registered at Namecheap. It points at the home internet connection's public IP address, which
  changes from time to time, so it must be kept up to date (see "The DNS record").

### Publishing a change

Run these from this folder, on the home network.

1. **Mount the share** (the NAS must be reachable: on the home network):
   1. In Finder open the **Go** menu and choose **Connect to Server…** (shortcut ⌘K).
   2. In the *Server Address* box type `smb://DiskStation.local` (no share name) and click **Connect**. After the first time
      the address is kept under *Favorite Servers* in the same dialog.
   3. Log in as the NAS user when asked. macOS lists the shared folders on the NAS; choose **web**.
   4. The share now shows in Finder's sidebar and appears in the shell as `/Volumes/web`. Check it from a terminal:

   ```
   ls /Volumes/web        # must list index.html, css, images, … If it does not, stop: the share is not mounted.
   ```

2. **Preview.** From this folder:

   ```
   scripts/deploy
   ```

   The script checks that the share is mounted (it refuses to run otherwise), then lists what it *would* do and changes
   nothing. Read the list. It should name only the files you changed. Lines that are just a directory (`./`,
   `arithmetic/`, …) are normal noise and can be ignored: the SMB share does not keep directory timestamps, so rsync always
   lists them. Anything starting with `deleting` is a file that is on the server, matches the whitelist, and is no longer in
   this folder: check that you meant to remove it. The script stops by itself if a run would delete more than 100 files.

3. **Publish.**

   ```
   scripts/deploy --publish
   ```

   It copies the changes, then compares every published file with this folder byte by byte and prints
   `none: the server matches` when all is well.

4. **Check the live site**, for example `https://peterpotts.com/arithmetic.html`.

5. **Back it up** (optional, independent of the above): `git add -A && git commit -m "…" && git push origin main`.

The script is a wrapper around one `rsync` command. You can run it by hand from this folder (add `-n` for a preview):

```
rsync -av --delete --filter='. .deploy-filter' ./ /Volumes/web/
```

What the flags mean: `-a` keeps the structure and timestamps, `-v` lists what is copied, `--delete` removes server
files that match the whitelist but no longer exist here, and `--filter='. .deploy-filter'` reads the whitelist rules from
that file.

### What is published: `.deploy-filter`

The file is a **whitelist**. Rules are read top to bottom, the first match wins, and the last rule (`- *`) excludes
everything not listed, so a stray file dropped into this folder is never published by accident. It publishes:

- the pages and site icons in the project root (`/*.html`, `/*.png`, `/*.svg`);
- the folders `css/`, `js/`, `pdf-files/`, `chemistry/` and `arithmetic/`, with everything inside;
- the three icon images the pages use, from `images/`.

It does not publish `README.md`, `.deploy-filter`, `.git`, `.idea`, `.claude`, `reeds/` or the unused travel photos.

To publish something new (for example a new folder), add a rule for it to `.deploy-filter`, run the preview and check
that it is listed. A new page in the project root (`something.html`) needs no change. If a file is missing from the live
site, a missing whitelist rule is the first thing to suspect.

**Excluded files are protected on the server.** Routine syncs use `--delete`, which never removes a file that the filter
excludes, so something that is on the server but not on the whitelist is left alone. That is why the server was cleaned once by
hand (see "Server cleanup"). **Do not add `--delete-excluded` to the routine command:** it makes rsync delete everything that is not
on the whitelist, which is only what you want in a deliberate cleanup.

### The DNS record

Namecheap has to know the home IP address, and that address changes from time to time. The script
[`scripts/namecheap-ddns-update`](scripts/namecheap-ddns-update) in this project keeps the record current. It is not published
to the website (it is not in `.deploy-filter`).

It is a copy of `~/gist/namecheap-ddns-update` (the original lives in the personal `gist` git repository) with two
changes: **the password is read from a file instead of being written in the script**, because this project is pushed to GitHub,
and an assignment that was never used (`host=www`) is removed. Everything else is the same.

#### One-time setup: the password file

The script reads the Namecheap dynamic DNS password from `~/.namecheap-ddns-password`, a file that holds the password and
nothing else. To create it from the password that is in the original script, without printing it:

```
grep '^password=' ~/gist/namecheap-ddns-update | cut -d= -f2- | tr -d "\"' " > ~/.namecheap-ddns-password
chmod 600 ~/.namecheap-ddns-password
wc -c ~/.namecheap-ddns-password        # the number of characters in the password (plus the newline); not zero
```

(Better still: set a new password at Namecheap and put that in the file; see Security below.) Without the file the script
stops at once with a message and does nothing.

#### What the script does, step by step

1. **Reads the password** from the file above (and stops if it cannot).
2. **Finds the public IP** of the home connection by asking `https://api.ipify.org`, an external "what is my IP"
   service.
3. **Checks that the Mac is at home.** It lists the Mac's own network addresses (`ifconfig`) and looks for one in the
   home network's `192.168.14.x` range. If there is none it prints `At work` and stops. The guard matters: away from home
   the public IP belongs to some other network, and writing it into DNS would point the website at the wrong place.
4. **Reads the last IP it recorded** from `~/.last_ip` (creating the file containing `0.0.0.0` if it does not exist).
5. **If the two differ**, it prints `IP has changed.` and, for each of the two names `www` and `@` (the bare
   `peterpotts.com`), calls Namecheap's dynamic DNS service, `https://dynamicdns.park-your-domain.com/update`, with the
   parameters `host`, `domain` (`peterpotts.com`), `password` and `ip`. That sets the record for the name to the new IP.
6. **Records the new IP** in `~/.last_ip`. If the IP had not changed it prints `IP has not changed.` and does nothing
   else, so it is safe to run as often as you like: an unchanged IP costs one request to ipify.

#### Weak points of the script

- **It never checks whether Namecheap accepted the update.** It ignores the reply and writes `~/.last_ip` regardless. If the
  call fails (no network, a wrong password), the script believes the record is current and will not try again until the
  IP changes once more. To force a retry: `echo 0.0.0.0 > ~/.last_ip && bash scripts/namecheap-ddns-update`.
- **It only works from this Mac, at home.** If the home IP changes while the Mac is off or away, the record stays out of
  date until the Mac is next on the home network *and* the script is run.
- **Nothing runs it** (see Status below).

#### Status

On this Mac it appears to be switched off. The line in `~/.zshrc` that mentions it is commented out
(`# namecheap-ddns-update`), there is no cron job or launch agent for it, `~/.last_ip` was last written on 20 June, and the
`gist` history has the commit "Revert namecheap-ddns-update" (20 June 2026). The site was reachable on 11 December 2026,
so either the home IP has not changed since then, or something else (the router or the NAS, perhaps) keeps the record
current. If nothing does, a change of home IP takes the site offline until the record is updated.

#### Checking and updating the record

From the home network, in this folder:

```
curl -s https://api.ipify.org          # the real public IP of the home connection
dig +short peterpotts.com              # what DNS currently says for the site: the two must match
bash scripts/namecheap-ddns-update        # update the record if they do not
```

#### Running it automatically (options; none of these is set up or tested)

- Run it from `~/.zshrc`, so it runs whenever a terminal opens at home (the commented-out line suggests this is what it
  used to do; I could not confirm it).
- Run it on a schedule with a `launchd` agent or `cron` on the Mac. This only helps while the Mac is awake and at home.
- Better: run it on something that is always at home and always on, such as the Synology NAS (DSM *Task Scheduler*) or
  the router, or use the built-in dynamic DNS feature of the NAS or router instead of this script. A script that must
  run on a laptop will always have gaps.

#### Security

- **The original script has the password written in it**, and it is committed to the `gist` repository, whose remote
  is on a **work (employer) GitHub Enterprise server**, so the password is in that history too. It is the Namecheap
  dynamic DNS password: anyone who has it can point `peterpotts.com` at any address. Treat it as exposed: set a new one
  in Namecheap (the domain's *Advanced DNS* page has a *Dynamic DNS* section, as far as I know; I have not looked in the
  account), put the new one in `~/.namecheap-ddns-password`, and stop using the original script (delete it from `gist`).
  Git history keeps old versions, so changing the password is the real fix, not deleting the file.
- Never put the password in this project: it is pushed to GitHub. The password file lives in your home folder, outside
  every repository, and is readable only by you.

### Not recorded (fill these in)

I could not find these written down anywhere on the Mac; they live on the NAS, the router and at Namecheap:

- which web server serves the share (Synology Web Station with Apache or nginx?) and which folder it serves;
- the router's port forwarding (80/443 to the NAS) and the NAS's firewall rules;
- where the HTTPS certificate comes from and how it renews (for example Let's Encrypt on the NAS);
- how the NAS itself is backed up.

### Server cleanup (done 11 December 2026)

The server had collected things that the site does not use. They were removed in one deliberate cleanup so that the share
now holds exactly the files on the whitelist (46 files, byte-identical to this folder):

| Removed | Files | Why |
|---|---|---|
| `.git/` | 34 | a January 2020 clone of an old repository in the web root, left over from an earlier way of deploying; if the web server served hidden folders it could have exposed the site's history |
| `reeds/` | 225 | a personal archive that no page links to (still in this folder) |
| `images/` photos | 33 | travel photos from an earlier design that no page uses (still in this folder); only the three icons remain |
| `README.md` | 1 | an old copy that an earlier sync had published |
| `.DS_Store` | 2 | macOS folder metadata |
| `script/` | 2 | not junk but renamed: the site's JavaScript folder is now `js/` (the conventional name for browser code, and it no longer clashes with the tooling folder `scripts/`). `index.html` loads `js/wiseWords.js` and `js/rotateTagline.js` |

**A backup of exactly those files (295, plus the two of the old `script/`) is in `~/Documents/Backups/peterpotts-web-share-removed-2026-12-11`.** Delete it when you are sure
nothing is missed.

How it was done, in case it is needed again (take a backup of whatever will be removed first):

1. Preview what a full cleanup would delete: `rsync -avn --delete --delete-excluded --filter='. .deploy-filter' ./ /Volumes/web/`
   and read every `deleting` line. Check that each file is also in this folder or in git, or back it up.
2. Run the same command without `-n`, adding `--max-delete=N` with N a little above the number of lines you saw, so that it
   stops by itself if it ever plans to delete more.
3. If rsync reports `unlinkat: Operation not permitted`, the files carry the macOS "immutable" flag, which the SMB share
   sets on read-only files (git stores its objects read-only). Clear it and run the command again:
   `chflags -R nouchg /Volumes/web/<folder>`.
4. Check: the same preview now shows nothing to delete, and
   `rsync -avn --checksum --delete --filter='. .deploy-filter' ./ /Volumes/web/` lists no files.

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

4. Commit the notebook **without outputs** (the project convention): `python scripts/strip_notebook.py --stage notebooks/NN_*.ipynb`
   or run it on the file before committing. Outputs are created again at export time.

### Exporting and installing the pages

```
cd ~/Documents/Projects/mobius && source venv/bin/activate
python scripts/export_site_pages.py --output /tmp/site-pages          # about two minutes: it runs every notebook
rsync -a --delete /tmp/site-pages/ ~/Documents/Projects/peterpotts.com/arithmetic/
```

`export_site_pages.py` executes each notebook, keeps the printed text, the figures and the Markdown, converts it to a
self-contained HTML page with nbconvert, sets the page title and adds the slim bar that links back to the site and to the
previous and next notebook. The `--delete` in the second command removes the page of a notebook you have deleted.

(With a working Jupyter kernel you can use `jupyter nbconvert --to html --execute --output-dir /tmp/site-pages
notebooks/*.ipynb` instead, but those pages have no site bar and no title.)

### Listing it on the Exact Arithmetic page

`arithmetic.html` lists the notebooks by hand, in the "Python Notebooks" section. For a new notebook add an entry like
this (and update the count in the paragraph above the list):

```html
<li><a href="arithmetic/09_new_notebook.html">09 &mdash; Title of the notebook</a>
   <p>One or two sentences on what it covers.</p>
</li>
```

### Then

1. Preview locally: `python3 -m http.server 8000` in this folder, open `http://localhost:8000/arithmetic.html`, and check the
   links and that the equations appear.
2. Deploy as described in "Publishing a change", then commit and push.

Things to know: the equations are typeset by MathJax, loaded from a CDN, so the pages need an internet connection to show
maths. Each page embeds its figures, so a page is 0.5–1.3 MB.
