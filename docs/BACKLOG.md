# Backlog

Built 2026-11-24 from `docs/CRITIQUE.md` ("Critique 2" issues and next steps, "Follow-ups, not
done", "Planned additions", "Left as it was"). This repo has had no overhaul, so there are no
`docs/overhaul-*.md` or `docs/research.md` files to draw from. `docs/CRITIQUE.md` stays the record
of why each item exists; this file is the order of work and its status.

Every session reads this file first and writes to it last.

## Rules for this repo (they replace the general ones where they differ)

- **A push to `master` deploys the live site** (`.github/workflows/deploy.yml`, SFTP to DreamHost).
  Nick said on 2026-11-25 that batch sessions push, so every row goes live as it lands. Run the
  row's checks before the merge, push, then confirm the deploy run succeeded and note it in the row.
- **There is no test suite.** "The suite passes" here means (one call since B35: `docs/check-pages.js`, from any local page): the page is opened at 1280x900 and
  390x844 with a fresh query string, no horizontal overflow, no console errors, and
  `docs/measure-contrast.js` reports no fails and no missing rows at both widths (add rows for any
  text a change touches). `docs/CRITIQUE.md`, "Measured contrast", says how it is run.
- Every new file that must reach the server needs a `put` line in the deploy workflow.
- Decided, do not reopen (`docs/CRITIQUE.md`, "Decided, no change"): the Donate button stays as
  it is, both "Hello, Friends!" headings stay, both back-to-top controls stay.
- Design context: very artsy, for theater and arts people; taped snapshots, paper edges, the
  script and stage-direction voice. Nick likes the tape on the Constellations flier.

## Items

Ordered by value (3 high), then size (S under an hour, M a session, L several sessions).

| id | item | source | size | value | status |
|---|---|---|---|---|---|
| B1 | Save the design context to `.impeccable.md` so later sessions do not stop to ask for it | Critique 2, open point | S | 3 | done 2026-11-25. `.impeccable.md` holds users, voice, palette, type rules, Nick's decisions and five principles, written from `docs/CRITIQUE.md` without asking. Not deployed (a repo doc, no `put` line). Update it when Nick decides something new. Deploy run 45558316111 succeeded. |
| B2 | Section headings in Fraunces (Baloo 2 only where it echoes the logo); hero tagline larger | Critique 2, decided; step 3 | S | 3 | done 2026-11-25. Intro, show, archive, scene and curtain-call headings now upright Fraunces 700-800 (font link adds upright 600..800); Baloo 2 kept only on the Donate button and ticket stubs. Tagline 12px to `clamp(0.8rem, 2.6vw, 1rem)`, one line at 390, ratio 5.21/5.22. B4 still owns the show title's glow and colour. Deploy run 45558509226 succeeded. |
| B3 | Phone layout of archive scenes: ticket stub above the photo, text at full width | Critique 2, P2; step 4 | S | 3 | done 2026-11-25. At 520px and below `.scene` is one column and the stub lies on its side (month, day, year in a row, dashed divider on the left) above the photo; scene text 262px to 350px wide at 390. Desktop unchanged. B12 (stub hover) still applies at all widths. Deploy run 45558692141 succeeded. |
| B4 | Show section off navy onto paper, taped flier the only dark object, title glow removed; waves and contrast rows redone | Critique 2, decided; step 2 | M | 3 | done 2026-11-25. Show section on `--warm`, one sheet with the gallery below; ink text, flier shadow brown; title `--orange-ink` with the archive title's teal print offset (4.18, large). Intro wave now teal to `#fde8c0`; contrast script has a show-title row, no fails at both widths. Done directly, not with workers (one section of one file). `docs/CRITIQUE.md` contrast table still lists navy ratios (B11). Deploy run 45559176338 succeeded. |
| B5a | Offerings page, design note for Nick to approve: page outline, what the menu and hero links say, where the email link sits. Write it under "Offerings page" below and mark this row needs-decision | Planned additions; Critique 2, P1; step 5 | S | 3 | done 2026-12-17. Nick approved the note under "Offerings page" as written: menu label "Classes & drums", the name is "acting classes" everywhere (B39 changes the hero), email link only on the Offerings page. Still owed by Nick: text, photos and the address (B5c, B5d). |
| B5b | Move the shared CSS out of `index.html` into one stylesheet with its `put` line; prove the home page is unchanged at both widths | Split of B5 | M | 3 | done 2026-11-25. All CSS now in `site.css` (linked as `site.css?v=1`; deploy puts it before `index.html`); README and `.impeccable.md` updated. New `docs/style-fingerprint.js` hashes every element's box and styles: identical before and after at 1280 and 390. Later rows that edit CSS edit `site.css` and bump `?v=`. Deploy run 45559442206 succeeded; live `site.css` serves 200. |
| B5c | Build `offerings.html` for drum circles and acting classes | Split of B5 | M | 3 | blocked: needs Nick's text (five facts per offering) and one photo of each; B5a was approved 2026-12-17 |
| B5d | Email inquiry link, menu and hero links on both pages, room for a fourth menu link at 390px | Split of B5 | S | 3 | blocked: needs B5c and the contact address |
| B6 | Tell Constellations once: keep the show section as the telling, cut archive Act I Scene 2 to its bill and a pointer | Critique 2, P2 | S | 2 | done 2026-11-25. Archive Act I Scene 2 keeps its stub, kind, title, place, stage direction, bill and the "See the production" link; its poster thumbnail and paragraph are gone (the "party after" detail went with it). `flier.jpg` is now used only by the show section's flier, which makes B9 a one-place change. Deploy run 45559831851 succeeded. |
| B7 | One name for the archive section across the menu link, eyebrow and heading | Critique 2, P2 | S | 2 | done 2026-11-25. Menu link "The year so far" is now "The Archive", matching the eyebrow "The Archive · Season One" and `#archive`; the heading "A Year in Three Acts" stays as the title. Menu still one line at 390 and shorter, which leaves B5d room for a fourth link. Deploy run 45559963640 succeeded. |
| B8 | Gallery picks: drop the near-duplicate audience shots (3, 4, 5 down to one), crop the app buttons out of photo 2; renumber the large views and the deploy list | Critique 2, P2 | S | 2 | done 2026-11-25. Six photos: kept 3 (warm, wide) over 4 and 5; photo 2 cropped in place to the story card (202x360, `?v=2`), alt rewritten; large views renumbered 1-6 with wrap-around; cue says "Six". `gallery (4).jpg` and `(5).jpg` are unused but left in the repo and on the server (no deleting data); photo 2's original is in history at 7ef2c24; B19 keeps `?v=` on replaced images. Deploy run 45560305858 succeeded. |
| B9 | Rename `flier.jpg` so returning visitors cannot be served the old copy with the street address; update `index.html`, social meta and the deploy list | Critique 2, P3 | S | 2 | done 2026-11-25. `flier.jpg` is now `constellations-flier.jpg`; `index.html` and the deploy list updated, its `put` moved before `index.html` so the page never points at a file not yet uploaded. Social meta uses `logo.png`, so it needed no change. The old `flier.jpg` (the clean copy) stays on the server, unused; Nick may delete it. Deploy run 45560768718 succeeded; live file serves 200. |
| B10 | Flier alt text (thin, has an em dash); em dashes in `<title>` and the meta descriptions | Follow-ups | S | 2 | done 2026-11-25. Flier alt now describes the art (two silhouetted faces against a starry sky traced with constellations); credits are not repeated since they sit beside it. `<title>`, `og:title` and `twitter:title` use a middot, the description a colon; `index.html` has no em dashes left. Deploy run 45560894573 succeeded; live title checked. |
| B11 | Docs catch-up: `README.md` Past Production row and a row for the archive; stale status lines in `docs/CRITIQUE.md` | Critique 2, P3 | S | 2 | done 2026-11-25. README: menu and archive rows, current Past Production and gallery rows, closed-production and add-photo notes. CRITIQUE: status lines say live, closed items point at their backlog rows, contrast table remeasured at both widths (37 rows, no fails). Docs only, not deployed; deploy run 45561190289 succeeded. |
| B12 | Remove the hover effect on ticket stubs (`.scene:hover .stub`), since a scene is not a link | Critique 2, P3 | S | 1 | done 2026-11-25. Removed `.scene:hover .stub` and the stub's now-unused transition from `site.css`; stubs keep their tilt and no longer move on hover at any width. `site.css?v=2`. Deploy run 45561662952 succeeded. |
| B13 | Footer copyright leaves "Organization" alone on a line at 390px | Critique 2, P3 | S | 1 | done 2026-11-25. The copyright line is three spans; at 520px and below the name and "Nonprofit Organization" each take a line and the dot is hidden, wider it stays one line (checked at 390, 540, 1280). `site.css?v=3`. Deploy run 45561870028 succeeded. |
| B14 | Unmasked poster is unreadable at thumbnail size: give it a large view like the gallery photos | Critique 2, P3 | S | 1 | done 2026-11-25. The poster thumbnail links to `#poster-unmasked`, a large view built like the gallery's (CSS `:target`, no JS) at the end of the archive section; it closes to `#poster-closed` and the page does not move. New `--cap` on `.lightbox img` keeps it at the image's own 360px (3x the thumbnail), so no upscaling. Adds a Back step like the gallery (B18). `site.css?v=4`; README row updated. Deploy run 45562178072 succeeded. |
| B15 | `Cache-Control: no-store` in the `.claude/launch.json` preview one-liner, to end stale reloads | Follow-ups | S | 1 | done 2026-11-25. The `site` one-liner in `.claude/launch.json` builds a handler subclass that adds `Cache-Control: no-store` to every response (checked on `/`, `site.css`, `logo.png`), so a plain reload shows edits. `docs/CRITIQUE.md` preview note and follow-up updated. Local only, nothing deployed; deploy run 45562540297 succeeded. |
| B16 | A not-found page in the site's look (`404.html` plus whatever DreamHost needs to serve it) | Critique 2, heuristic 9 | S | 1 | done 2026-11-25. Named `missing.html`, not `404.html`: DreamHost's Apache already points its 404 ErrorDocument there, so no `.htaccess` (none touched). Paper hero, small taped logo, stage direction, "This scene isn't in the script", one home button; root-absolute paths, `noindex`; `site.css?v=5`, `put` line, README note, contrast script has its rows (no fails at 1280 and 390). Deploy run 45562864123 succeeded; live `/nope-xyz` and `/some/deep/path.html` return 404 with the page. |
| B17 | The hero's two soft discs: keep, restyle or remove | Left as it was | S | 1 | done 2026-11-25 (Nick took the recommendation: remove). The `.hero::before/::after` discs are gone from `site.css`, so both `index.html` and `missing.html` lose them; `site.css?v=6`. `docs/measure-contrast.js` no longer blends discs in; phone hero rows rose (sentence 11.2, Instagram link 5.07), CRITIQUE "Left as it was" closed. No fails at 1280 and 390 on both pages. Deploy run 45568832824 succeeded. |
| B18 | Escape closes a large photo, and photos stop adding Back steps. Needs a few lines of JavaScript on a site that has none | Limits of the large photo view | S | 1 | done 2026-11-25 (Nick took the recommendation). New deferred `site.js?v=1`, linked from `index.html` only (`missing.html` has no large views), with its `put` line: clicks on `.shot`, `.poster-open` and links inside `.lightbox` go through `location.replace(hash)`, and Escape follows the open view's backdrop link, so no Back steps are added and the page does not move (checked: history length and scroll unchanged). Without JS the views work as before via `:target`. README's "No JavaScript" line corrected. Deploy run 45569230063 succeeded; live `site.js` serves 200. |
| B19 | Larger gallery originals (the current ones are 512px tall, so the large view is soft) | Follow-ups | S | 1 | blocked: needs larger original photos from Nick |
| B20 | Final `/polish` pass over the home page and `missing.html` as they stand | Critique 2, step 6 | M | 1 | done 2026-11-25 (done directly, as B4 was, not with workers). `.archive` is `overflow: clip` (hidden as fallback) so the act marks finally stick, at 4.5rem to clear the menu; Nunito 700, never loaded, set to 600 everywhere; focus ring is `--orange-ink`, cream on the teal intro, orange2 in the footer and large views; the logo pop-in eases out instead of bouncing; the gallery cue hides from 1400px (the strip fits there) instead of 1900px; `missing.html` gets the apple-touch-icon. `site.js` now moves keyboard focus into a large view (Close, or the same Previous/Next when stepping) and back to its photo or poster on close or Escape. `site.css?v=7`, `site.js?v=2`; no new files. Checked at 1280x900 and 390x844 on both pages: no overflow, no console errors, contrast script no fails or missing rows. Deploy run 45572719395 succeeded. Left as is: the skip link is 40px tall and the not-found home button 43px. |
| B21 | `/polish` pass over `offerings.html` once it is built | Split of B20 | S | 1 | blocked: needs B5c and B5d |
| B22 | Typographic apostrophes and quotes in the copy ("isn't", "Actor's", "We're" use straight `'`), in the HTML and in any checks that match text | B20 polish pass | S | 1 | done 2026-11-25. Fourteen straight apostrophes and `&#39;` entities in visible text and alt text (12 in `index.html`, 2 in `missing.html`) are now `’` (U+2019); the copy has no quotation marks, so none needed curling. Attribute delimiters, CSS, JS, URLs, meta tags and comments untouched; no check matched this text, so `docs/measure-contrast.js` is unchanged. UTF-8 without BOM, no `?v=` bump (no CSS or JS change). Checked at 1280 and 390 on both pages: no overflow, no fails or missing rows. Deploy run 45573375399 succeeded; live pages serve `’`. |
| B23 | The Archive as an interactive toy theater, newest scene first: every event playable, videos, about half whimsy | Nick, 2026-12-11 | L | 3 | done 2026-12-11 (reviewed and checked by the session at 1280 and 390, merged, deploy run 48914618679 succeeded, live page shows the theater with no console errors). New deferred `theater.js?v=1` (put line) builds the Village Toy Theater from the playbill: ten painted backdrops picked by `li.scene[data-backdrop]`, curtain sweep, photo on a stick, marquee, typed stage direction, stub reel newest-left, Rewind/Forward, arrow keys, swipes, `aria-live` line; Forward past the newest scene is the curtain call with a ticket shower. Toys: synthesized drums (silent until the first tap), moon that rises and flies witches (1 of 50), menorah lit candle by candle, golden mask that lifts, stars to connect, candles to blow out, a light cord, drums that take turns, spotlight, camp flag, LACMA lamps, a peeking stagehand. Playbill reordered newest first and folded behind "Read the whole playbill" with JS; Archive moved after the intro (waves and menu updated, `missing.html` menu too). Inclusion Week film strip plus three paper-framed views (`#film-1`..`3`, `preload="none"`; `site.js?v=3` pauses on close). `site.css?v=8`; 11 contrast rows added. Headless Chrome at 1280x900 and 390x844, normal and reduced motion: no overflow, no console errors, no contrast fails or missing rows. Chanukah clips not fetched (brief said not to). |
| B24 | Production-readiness checklist (Nick's 20-item list) and a search engine plan | Nick, 2026-12-15 | M | 3 | done 2026-12-15. `docs/SEO-PLAN.md` has the 20 items, what was added and why the rest are not needed, and the plan (rows B25 to B31). Added: `favicon.ico` (live one was 0 bytes), `apple-touch-icon.png`, `icon-192/512.png`, `site.webmanifest`, `robots.txt` (replaces the server's generic one), `sitemap.xml`, `og-image.jpg` 1200x630, canonical link, `TheaterGroup` JSON-LD; `logo.png` 288 to 109 KB and the flier 259 to 198 KB, same look. New `tools\Build-SiteImages.ps1` (+ test) renders the share card from `tools\share\og-card.html`. `missing.html` gets the icons and `site.css?v=8`. Checked at 1280 and 390 on both pages: no overflow, no console errors, no contrast fails. Deploy run 49502890829 succeeded; all eight new files serve 200 live. |
| B25 | Google Search Console (domain property, DNS TXT at DreamHost) and Bing Webmaster Tools; submit the sitemap | SEO plan 1 | S | 3 | open: needs Nick (his accounts) |
| B26 | Google Business Profile as a service-area business, street address hidden | SEO plan 2 | S | 3 | open: needs Nick (account, category, verification) |
| B27 | 301 from `www.takesavillage.la` to the bare domain; check for an existing server `.htaccess` first and merge, never overwrite | SEO plan 5 | S | 2 | done 2026-12-15. New step in the deploy workflow fetches the server's `.htaccess`, puts `.github/htaccess-www.conf` (mod_rewrite 301 to the bare domain) at its top, keeps the rest, saves the original once as `.htaccess.before-www`, and puts it back if the site stops answering 200. The server had no `.htaccess`. Live: `https://www.` and `http://www.` 301 to `https://takesavillage.la/` (paths kept), apex 200, `/nope-xyz` still 404 with `missing.html`, `/.htaccess` 403. Deploy run 49511426232 succeeded. |
| B28 | A page per production with `TheaterEvent` JSON-LD, linked from "What's next", added to `sitemap.xml` | SEO plan 3 | M | 3 | done for Constellations 2026-12-15; repeat per show. `constellations/index.html` at `/constellations/`: the show section as a page (h1, by-line with Nick Payne, a paragraph on the play, cast Johanna Auxais and Ray Auxais from the playbill photo, credits, the six photos with large views), own title, description, canonical, `TheaterEvent` + `BreadcrumbList` JSON-LD, in `sitemap.xml`. Home unchanged except one teal link under the show credits (orange ink is 4.18 on warm). `measure-contrast.js` has a production list (`main.production`). README "Announce a new production" says how to copy it. Checked at 1280 and 390 on home, production and not-found pages: no overflow, console errors, contrast fails or missing rows. Live 200. Next show: add `offers` (ticket link, price) and show times. |
| B29 | Analytics: none, GoatCounter or Cloudflare Web Analytics (cookieless, no banner); with it a short privacy note | SEO plan 6 | S | 2 | done 2026-12-17. Nick chose none: no analytics script, the site keeps collecting nothing, so no privacy note or banner. Search Console stays the only measure. B39 records this in `docs/SEO-PLAN.md`. |
| B30 | Self-host the Google fonts (woff2 in `fonts/`, `@font-face` in `site.css`, put lines) | SEO plan 5 | S | 1 | done 2026-12-15. `tools\Update-Fonts.ps1` (+ test) saved the Latin subset (five variable woff2, 263 KB) to `fonts/` and wrote the `@font-face` block at the top of `site.css`; Google font links and preconnects gone from every page; `site.css?v=9`. No requests leave the site (checked in the browser), all five families load. Live fonts serve `font/woff2`. |
| B31 | PageSpeed Insights on the live page at phone width, fix what is red | SEO plan 5 | S | 1 | done 2026-12-15 (repeat quarterly; the keyless API was over quota, so pagespeed.web.dev). Mobile: home 100/100/100/100 (LCP 0.9 s), `/constellations/` 99/100/100/100 (LCP 2.0 s, the flier). Nothing red. Largest yellow item: "Improve image delivery" (flier and gallery are larger than shown; a 680px flier would cut the production page's LCP). |
| B32 | Home page design pass: event snapshots in the hero, no archive discs, sentence-case labels, archive heading in one color | Nick, 2026-12-17 | M | 3 | done 2026-12-17, live (deploy run 50150852900). Hero is `div.callboard`: logo plus `gallery (3)`, `csun` and `gallery (1)` (files already on the server, no new `put` lines), pinned up in turn on load. `.archive::before/::after` discs and `.archive-title em` removed. Tagline, by-line, run, act, scene and intermission labels are sentence case; dots joining phrases and text-link arrows gone, also on `constellations/`. Checked at 1280 and 390 on all three pages: no overflow, contrast fails or missing rows (49 on home). |
| B33 | Toy theater direction: oldest ticket at the left, reel opens scrolled to the newest, so Rewind, the left arrow key and the tickets agree; reword the reel cue ("newest at the left") | Critique 3, P1 | S | 3 | done 2026-12-17, live (deploy run 50177914424). Rewind, Forward, the arrow keys and all ten tickets checked at 1280, Rewind and tickets at 390. Also fixed: the note on the stage lip kept the last scene's text. |
| B34 | One line inviting schools and groups to message on Instagram about drum circles and workshops, until B5c and B5d land | Critique 3, P1 | S | 3 | done 2026-12-17, live (deploy run 50177914424). `p.book-note` under the "What's next" line, two contrast rows added (51 on home, no fails at 1280 or 390). Remove or repoint it when B5d lands. |
| B35 | Trim the home page's Constellations section to flier, dates and the link; the six photos and their large views live only on `/constellations/`. Update the gallery rows in `docs/measure-contrast.js` | Critique 3, P2 | M | 2 | done 2026-12-17, live (deploy run 50180342414). Home show panel is flier, title, run line ("Seven performances at The Village, Van Nuys") and the link, now "the play, cast, credits and opening-night photos"; its gallery and six large views are gone (images stay, `/constellations/` uses them). Home-only CSS under `main:not(.production) > .show-section`. Six home rows dropped from `measure-contrast.js` (45 rows). New `docs/check-pages.js` runs it on all three pages at both widths in one call. |
| B36 | Toy theater content: scene title on the program card, the "Photo: Golden Hour Studio" credit, a production photo for the Constellations scene | Critique 3, P2 | S | 2 | done 2026-12-17, live (deploy run 50180778140). `theater.js` puts the scene's name (`p.th-prog-title`) on the program card under the date, and a credited poster's figcaption (`p.th-credit`) at its foot. The Constellations scene got `gallery/gallery (8).jpg` (the silhouettes, already on the server), so it has a cutout. `measure-contrast.js` rows may take a third entry: present only in some states, reported `absent`, not missing. |
| B37 | Curtain call: say "End of Season One" fewer than four times at once, and add a second Donate button, identical to the hero's, beside the Instagram link | Critique 3, P2 | S | 2 | done 2026-12-17, live (deploy run 50181097145). At the curtain call the title shows twice (marquee, the playbill's curtain call): the bow reads "Bravo!" and the program card is hidden (`program.hidden`), since the curtain call sits just below it. `p.cc-links` holds the Instagram link and a Donate button identical to the hero's; wraps under it at 390. Contrast row added (48 on home). |
| B38 | Small items: current page marked in the `/constellations/` menu, larger credits, leftover dots (theater arch, footer) and the arrow on "Back to the top", "swipe" wording on desktop, a faint 1px line where the teal intro meets its waves (seen in a scaled preview; check at real size); then a polish pass | Critique 3, P3 | S | 1 | done 2026-12-17, live (deploy run 50182127099). The `/constellations/` menu's Constellations item links to the page itself with `aria-current="page"` and a 3px orange-ink underline (nav label "Site"); credits and venue 12.5/13.6px to 14.7px. Theater arch reads "Takes a Village, Season One" ("presents" wrapped at 390), the copyright is two lines at every width with no dot (`.sep` gone from all three pages), "Back to the top" has no arrow, the gallery cue says "Scroll sideways". The 1px line was real at full size (a blended row under the teal intro at 390, 1280 and 1366): `.intro + .wave { margin-top: -1px }` removes it, checked by pixel. Contrast row for the current menu link (17 on `/constellations/`); `check-pages.js` ok on all six. |
| B39 | Say "acting classes" instead of "arts workshops": the home hero line, the JSON-LD description in `index.html`, and `tools\share\og-card.html` with the share image rebuilt from it. In `docs/SEO-PLAN.md` mark analytics (checklist 15, 17, 18 and section 6) as decided: none | Decided with Nick 2026-12-17 | S | 2 | done 2026-12-17. Hero line, JSON-LD description, `tools\share\og-card.html` and `.impeccable.md` say "acting classes"; `og-image.jpg` rebuilt with `Build-SiteImages.ps1` (icons came out identical, its test passes). `docs/SEO-PLAN.md` items 15, 17, 18, section 6 and its header record analytics: none. Wording only, so no new test; `check-pages.js` ok on all three pages at both widths, no console errors. "Arts workshops" stays only in `docs/CRITIQUE.md` and the B5a note as history. Link-card caches pick up the new share image on their own. |

## Interactive archive (B23)

Nick, 2026-12-11: newest events should come first, scrolling back through history; then "make
me something super interactive and storytelling that shows all the events and activities, over
the top, interactive and fun, and about 50% whimsy". That is also his yes to JavaScript for it
(design principle 5).

### Design

- **The Village Toy Theater.** The Archive opens on a paper toy theater: a cardboard proscenium
  (painted "Takes a Village · Season One" on the arch), red paper curtains, footlights, all in the
  paper-and-tape world (`.impeccable.md`). Each scene gets a backdrop drawn in CSS/SVG, no stock
  art: schoolyard in full sun (Inclusion Week), mall with a giant menorah (Chanukah), backyard
  under string lights and a full moon, Casa 0101's red curtain and golden mask, Golden Hour
  Studio's candles, CSUN's stage, camp, LACMA plaza, the Constellations star field, the Prologue's
  bare stage. The scene's taped photo slides on like a cut-out on a stick, the title goes up on a
  marquee, and the stage direction types itself out in the script voice.
- **Newest first.** It opens on the latest scene. A ticket-stub reel under the stage (the stubs
  the playbill already has) runs newest at the left; "Rewind" and "Forward" lever buttons, arrow
  keys and swipes move through it, with a curtain sweep between scenes and "Scene 5 of 10".
- **Toys (the whimsy half).** Drums on the stage lip that play when tapped, clicked or keyed
  (Web Audio, synthesized, no sound files, nothing plays until the first tap); the moon rises
  and can be clicked; the menorah lights candle by candle; the curtain call ends in a ticket
  shower; small surprises are welcome (a stagehand peeking from the wings) as long as the facts
  stay readable.
- **Videos.** Scenes with clips show a film strip of posters; a clip opens in a paper-framed
  view with controls and sound, `preload="none"`, paused on close. Inclusion Week has
  `archive/inclusion-conductor`, `inclusion-circle` and `inclusion-all-abilities` (`.mp4` and
  `.jpg` poster, 540x720, put lines already in the deploy workflow). Chanukah's Dec 10 post has
  four more clips: a signed-out post page carries their MP4 URLs in its `video_versions` JSON;
  add them with `tools\Add-ArchiveVideo.ps1`.
- **Placement.** The Archive moves up to follow the intro, so the newest event is one scroll from
  the top; Constellations and its photo strip follow it. Nick may veto this; it is one move.
- **One source of truth.** The playbill markup (`li.scene` in `index.html`) stays the content.
  `theater.js` (deferred) reads it and builds the theater, so adding a scene is still plain HTML.
  The playbill itself is reordered newest-first and is what shows without JavaScript.
- **Readable for everyone.** Real buttons, an `aria-live` line naming the scene, focus kept in
  the theater, 390px wide works (stage scales, reel scrolls), WCAG AA text, and under
  `prefers-reduced-motion: reduce` no sweeps, typing or showers, only instant swaps.
- **Files.** `theater.js` plus rules in `site.css` (bump both `?v=`), put lines for anything new.

## Offerings page

B5 was split on 2026-11-25 into B5a to B5d (rows above). B5a's design note goes here.

### Design note (B5a, 2026-11-25): approved by Nick 2026-12-17

Approved as written, with these answers to "What Nick decides or sends": (1) outline approved;
(2) menu label "Classes & drums"; (3) the name is "acting classes" on the page and in the home hero
(B39). (4) is still owed: text, photos, contact address. Since the note was written the home menu
became What's next, The Archive, Constellations, so read "The year so far" below as out of date:
the fourth link wraps the menu to two centred rows at 390px.

**The page.** `offerings.html`, a second page with the home page's head, fonts, stylesheet (B5b),
sticky menu, footer and back-to-top. Same paper-and-tape look; it reads as a programme insert.

1. **Top.** The logo, smaller, linking home. Heading in Fraunces: "Come make something with us".
   One plain line under it: what is on offer and that it is in Van Nuys (Nick's words).
2. **Drum circles** (`id="drum-circles"`), laid out like an archive scene: a taped snapshot on
   one side, a stage direction as the eyebrow ("[Enter the drums.]"), then plain facts in this
   order: what it is, who it is for, when and where, what to bring, cost or donation. Ends with
   an email link, "Ask about a drum circle", subject filled in.
3. **Acting classes** (`id="acting-classes"`), the same shape, tilted the other way, teal tape
   where the drums have orange. Ends with "Ask about acting classes".
4. **Curtain call.** "Write to us" with the address shown as text (so people without a mail app
   can copy it) and as a `mailto:` link; the Instagram link; nothing else. Donate stays on home.

**Menu.** Home gets a fourth link, "Classes & drums", pointing at `offerings.html`. On the
Offerings page the menu reads: Home, Drum circles, Acting classes, Write to us. At 390px four
links do not fit one line, so B5d lets the menu wrap to two centred rows (or shortens "The year
so far" to "The year").

**Hero link on home.** Turn the words "lead drum circles" and "teach arts workshops" in the
existing hero sentence into links to the two sections, instead of adding another button: Donate
stays the hero's only button and the sentence already says it.

**Where the email link sits.** On the Offerings page only: once under each offering, once in the
curtain call. Not in the home hero and not in the footer, so it stays tied to an offering.

**What Nick decides or sends.**
1. Approve the outline above, or say what to change.
2. The menu label: "Classes & drums" (recommended), "Join in", or "Offerings".
3. "Arts workshops" in the hero vs "acting classes" on the page: recommend one name. Suggest
   changing the hero to "teach acting classes" if acting is the only workshop.
4. Text for each offering (the five facts above), one photo of each, and the contact address.

Then B5c builds the page, with `put offerings.html` and a `put` per photo in the deploy workflow.

## Notes for later sessions

- `core.autocrlf` is on: after a merge or branch switch `index.html` is CRLF in the working copy
  (blobs are LF). A script that matches multi-line text must match `
`, not `
`.
- Since B5b the CSS lives in `site.css`, not in `index.html`. Bump `site.css?v=N` in every page's
  `<link>` whenever `site.css` changes, or returning visitors keep the old copy.
- A production page’s menu starts with Home (`/`), added 2026-12-18 because `/constellations/` had no
  menu link back to the top of the home page. A four-link menu is tightened under 420px and again
  under 370px by the `:has(> li:nth-child(4))` rules in `site.css`; it fits one line from 360px up.
  B5d’s fourth home link ("Classes & drums") is longer, so measure it rather than assume it fits.
- `tools\Test-LiveSite.ps1 -Quiet` answers "is it live": every deployed file against `origin/master`.
- To prove a refactor changed nothing visible, run `docs/style-fingerprint.js` before and after at
  both widths (how to run it is in its header).
- Before running `docs/measure-contrast.js`, finish the fade-ins
  (`document.getAnimations().forEach(a => a.finish())`) or the hero and intro rows read ratio 1.
- `site.css` is at `?v=15` (B38; `index.html`, `missing.html` and `constellations/index.html` link it, bump all three). `theater.js` is at `?v=5` (B38). `site.js` is at `?v=3` (B18, B20, B23); bump it when it changes. `.archive` must stay `overflow: clip`, not `hidden`, or the sticky act marks stop sticking. A new large view needs no JS change if it uses the `.lightbox` markup and its opener has class `shot` or `poster-open`. Large views (`.lightbox`) take an optional `--cap` (max height, default 640px) for images smaller than the gallery's.
- `gallery/gallery (4).jpg` and `(5).jpg` are no longer on the page (B8). Nick may delete them from
  the repo and the server; a session should not.
- Since B22 the copy uses curly apostrophes (`’`, U+2019); new text should too, not `'` or `&#39;`.
- Instagram check, 2026-12-07: the archive is level with @takes.a.village.la up to the Dec 5 post.
  Added Act Three, Scene 4 (Chanukah in Northridge, Dec 6) with no photo; the only images posted
  were Chabad of Northridge's flier. If photos from the evening are posted, add one to the scene.
  Instagram froze in Claude in Chrome; the built-in browser read the profile signed out.
- Instagram check, 2026-12-11: level up to the Dec 11 post. Scene 4 got a still from the Dec 10 video
  post (`archive/chanukah.jpg`); that caption says "the last day of Chanukah", but the scene keeps
  Dec 6 from the flier. Added Scene 5, Inclusion Week at O'Melveny Elementary (Dec 11 post, no exact
  date given, so its stub reads "Inclusion Week, Dec 2026"); masthead says Ten Scenes. New archive
  photos go in with `tools\Add-ArchivePhoto.ps1` (resize to 360px plus the deploy `put` line).
- Since B16, `docs/measure-contrast.js` measures a short row list on `missing.html` (it detects `.lost`) and the full list on the home page.
- Since B38 a production page marks itself in the menu: its item links to the page with `aria-current="page"` (styled in `site.css`). A new show page should do the same.
- The local preview server (`site`) sometimes answers ERR_CONNECTION_REFUSED to a burst of requests at 390 wide; the files are there (each fetches 200 on its own). Check such console errors one by one before calling them a site fault.
- For B38 (2026-12-17): since B35 the home page has no `.credits`, so "larger credits" means `/constellations/` only. The only visible swipe wording left is the `/constellations/` gallery cue (`.cue-scroll`); the theater's photo credit (`.th-credit`, B36) is already 13.6px.

## Decided with Nick, 2026-11-25

- Order stands as listed; nothing struck.
- Batch sessions push to `master`.
- Not answered, so the recommended default applies: B5 is split into four rows; B5c, B5d and B19
  are blocked until Nick supplies the Offerings text, the contact address and larger photos.
- B17 (hero discs) and B18 (JavaScript so Escape closes a photo) each need Nick's choice: a
  session marks them needs-decision with a recommendation rather than guess.
- Later the same day: B17, remove the hero discs (on `missing.html` too); B18, add the small
  deferred `site.js` as recommended. Both rows are todo again. B5a is still waiting for Nick.
- Later still: B20 runs now on the pages as they stand; B21 is the Offerings page's own pass.

## Decided with Nick, 2026-12-17 (critique 3)

- Scope is everything in critique 3 (B33 to B38); B33 and B34 go first, together.
- The home page may be trimmed: the Constellations photos live only on the production page.
- A second, identical Donate button may go at the curtain call. The hero's stays as it is.

## Decided with Nick, 2026-12-17 (B5a and B29)

- B5a: the Offerings design note is approved as written. Menu label "Classes & drums". The email
  link stays on the Offerings page only.
- The workshop is called "acting classes" everywhere; "arts workshops" goes (B39).
- B29: no analytics. The site collects nothing; no privacy note, no banner.
- Still owed by Nick before B5c and B5d can start: the five facts for each offering, one photo of
  each, and the contact address. B19 still needs larger original gallery photos.
