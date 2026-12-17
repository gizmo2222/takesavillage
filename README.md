# Takes a Village LA

Website for **Takes a Village**, a Los Angeles nonprofit theater company staging intimate backyard performances at The Village in Van Nuys.

Live at **[takesavillage.la](https://takesavillage.la/)**.

One static home page (`index.html`) that holds the whole site, a page per production for search engines (`constellations/index.html`, see "Search and sharing"), a not-found page (`missing.html`) and one stylesheet (`site.css`, shared by every page). Fonts are served from `fonts/` (no Google requests). No build step and no server code. Two small deferred scripts, no libraries: `site.js` on the home and production pages, `theater.js` on the home page only. `site.js` enhances the large photo and film views: Escape closes one, opening, stepping or closing one adds no Back step, and a film pauses when its view closes; with it off they work as before, through CSS `:target`. `theater.js` builds the Village Toy Theater from the Archive's playbill (see below); with it off the playbill shows as plain HTML. When `site.css`, `site.js` or `theater.js` changes, bump the `?v=` number where each page links it so returning visitors get the new copy.

`missing.html` is what DreamHost shows for any address that has no page (its Apache looks for that name in the site folder, so no `.htaccess` is needed). It is served at the missing address, so its links and asset paths start with `/`. Keep its menu links (`/#upcoming` and so on) in step with the home page's.

## Page sections

| Section | What's there |
|---|---|
| **Menu** | Sticky bar: What's next, The Archive, Constellations; a round back-to-top button follows the page |
| **Hero** | The callboard (`div.callboard`: the logo with three event snapshots taped up behind it, `p.pinned`; each one’s crop and tilt is in `site.css`, with a separate phone crop), tagline, one sentence saying what the company does (`p.hero-line`), Instagram link, **Donate via Venmo** button (`@Takes-a-village1`) |
| **Intro** ("Hello, Friends!") | Who the company is, then the one-line "What's next" note (`p.next-note`, `id="upcoming"`, where the menu's "What's next" lands), then the booking line (`p.book-note`), which sends schools and groups to Instagram until the Offerings page exists |
| **The Archive** (`#archive`) | Right after the Intro, so the newest event is one scroll from the top. "A Year in Three Acts": Season One as a playbill, **newest scene first** (Act Three Scene 5 at the top down to the Prologue; the intermission sits between Acts Two and One). Each `li.scene` has a ticket stub, most a taped photo from `archive/`, a stage direction and a bill, and a `data-backdrop` naming its painted backdrop in the toy theater. Inclusion Week has a film strip of three clips (`archive/inclusion-*.mp4`, each opening a paper-framed view `#film-1` to `#film-3`, `preload="none"`). The Unmasked poster opens a large view (`#poster-unmasked`). With JavaScript, `theater.js` reads the playbill and builds **the Village Toy Theater** above it (proscenium, curtains that sweep between scenes, backdrop, the photo on a stick, marquee title, the stage direction typing out, a ticket-stub reel newest at the left, Rewind/Forward, arrow keys, swipes, drums to tap, a toy per backdrop, a ticket shower at the curtain call); the playbill then folds behind "Read the whole playbill". A curtain call with the Instagram link and "Back to the top" ends the section |
| **Past Production** (`#constellations`) | *Constellations* (May 2026) on paper: taped flier (`constellations-flier.jpg`), description, run line ("May 8–23, 2026", seven performances), venue, credits |
| **Opening Night** | Six photos from `gallery/` in a strip that scrolls sideways; each opens a large view (`#photo-1` to `#photo-6`, CSS `:target`, enhanced by `site.js`) |
| **Footer** | Instagram link, copyright |

The sections are joined by curved SVG "waves". In each wave, the path ending `L1440,60 Z` fills **below** the curve and must use the **next** section's colour; the path ending `L1440,0 Z` fills **above** the curve and must use the **previous** section's colour.

Colours: teal `#2EADA3`, cream `#FFF6E8`, warm `#FDE8C0`, brown `#5C3317` (see `:root` in `site.css`). The hero gradient ends in warm.

## Common updates

- **Announce a new production:** edit the "What's next" line at the end of the Intro (`p.next-note`). To feature it fully, add a section after the Intro that copies the Past Production section's layout (flier, dates, venue, credits), move `id="upcoming"` onto it, and recolour the waves either side by the rule above. For search, also give it a production page: copy `constellations/` to a folder named after the show, change the words, dates, credits, photos and the `TheaterEvent` JSON-LD (add `offers` with the ticket link and price, and show times in `startDate`), add it to `sitemap.xml` and give the folder a `-mkdir` and `put` line in the deploy workflow. Link it from the "What's next" line and the show section.
- **After a production closes:** move it into Past Production with a run line (`p.show-run`) in place of its dates, swap in its flier and gallery, and add it to the archive as a scene. Give a replaced image a new file name or a `?v=` query so returning visitors get the new copy.
- **Add gallery photos:** put them in `gallery/`, add an `<img>` with real `width`/`height` to the strip and a matching large view (`div.lightbox`; renumber the ids, the Previous/Next links and the "N of 6" counts), **and** add a matching `put` line to the deploy workflow — it uploads each file by name.
- **Add an archive scene:** copy an `li.scene` in the playbill and put the new one **at the top** of its act (newest first; a new act goes above Act Three, with the scene numbers in `.scene-kind` counting up within the act). Give it a `data-backdrop`: one of `schoolyard`, `menorah`, `casa`, `moonyard`, `candles`, `csun`, `camp`, `stars`, `founding`, `lacma` or `bare` (plain boards). A new painted backdrop or toy is an entry in `BACKDROPS` and `TOYS` in `theater.js`. The theater picks the scene up by itself, counts it in "Scene N of M" and adds its stub to the reel; change "Ten scenes" in the masthead.
- **Add a film clip to a scene:** `.\tools\Add-ArchiveVideo.ps1 -Source <clip> -Name <name>` makes `archive\<name>.mp4` and `.jpg` with their `put` lines. In the scene, add an `li` to its `ul.film-reel` (copy the Inclusion Week one; add a `div.film-strip` if the scene has none) linking to `#film-N`, and copy a `div.lightbox.film` at the end of the Archive section with the new id, its `video` (`preload="none"`, `poster`, `width="540" height="720"`), a caption, and renumbered Previous/Next links and "N of M" counts.
- **Add an archive scene photo:** `.\tools\Add-ArchivePhoto.ps1 -Source <photo> -Name <name>` saves a 360px copy as `archive\<name>.jpg`, adds its `put` line to the deploy workflow and prints the `width`/`height` for the `<img>` tag (see `tools\README.md`).
- **New files of any kind** need a `put` line in `.github/workflows/deploy.yml`, or they won't reach the server.

## Search and sharing

`robots.txt`, `sitemap.xml` (add every new page), the canonical link and the `TheaterGroup` JSON-LD in
`index.html`'s head, and the icon set (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`,
`icon-192.png`, `icon-512.png`, `site.webmanifest`). `og-image.jpg` is the 1200x630 picture shown when
the site is shared; it and the PNG icons are rendered by `.\tools\Build-SiteImages.ps1` from
`tools\share\og-card.html` and `favicon.svg`. The plan and what is still to do: `docs/SEO-PLAN.md`.

Production pages (`/constellations/` today) repeat a show section as a page of its own, with its own title, description, canonical link and `TheaterEvent` JSON-LD, so a search for the show can land on it. The home page stays the whole site; its show section links to the page with one line. Every path on a production page starts at the site root (`/site.css`, `/gallery/...`). `docs/measure-contrast.js` checks a production page with its own list (it looks for `main.production`).

`www.takesavillage.la` redirects to `takesavillage.la`: the deploy workflow merges `.github/htaccess-www.conf` into the server's own `.htaccess` (keeping the rest, a copy of the original saved once as `.htaccess.before-www`) and puts the original back if the site stops answering.

Fonts: `.\tools\Update-Fonts.ps1` downloads the Latin subset of the three Google fonts into `fonts/` and writes the `@font-face` block at the top of `site.css`; bump `site.css?v=` afterwards.

## Deploy

Every push to `master` runs `.github/workflows/deploy.yml`, which uploads the files over SFTP to `takesavillage.la` (DreamHost). It can also be run from **Run workflow** on the Actions tab.

- Repo secrets: `SFTP_USER`, `SFTP_PASSWORD`
- The server's SSH host keys are pinned in `.github/known_hosts`. If the host ever changes them, refresh with `ssh-keyscan takesavillage.la > .github/known_hosts` (after confirming the change with the host).
