# Search engine plan for takesavillage.la

Written 2026-12-15 (backlog B24). The rows it adds to `docs/BACKLOG.md` are B25 to B31. Done the same day: B27 (www redirect), B28 for Constellations (`/constellations/`), B30 (fonts served from the site), B31 (PageSpeed: home 100 in all four, Constellations 99/100/100/100). Still open: B25, B26 and B29, which need Nick.

## Where the site stands

One page, fast (the home page HTML is under 8 KB gzipped, images are small and lazy), mobile-first,
real photos with descriptive alt text, a clear title and description. Most visitors come from
Instagram. Nothing on the site was telling search engines what it is, and the name is hard: "takes a
village" is a common phrase and many groups use it. The plan below is mostly about two things:
making Google sure that **Takes a Village LA** is a Van Nuys theater company, and giving it pages
that match what local people search for.

## The 20-item checklist, 2026-12-15

| # | Item | State |
|---|---|---|
| 1 | Custom 404 page | Had it: `missing.html` (B16), now with the new icons and current stylesheet |
| 2 | Meta title on every page | Had it (both pages) |
| 3 | Meta description on every page | Had it on the home page; the 404 page is `noindex`, so it needs none |
| 4 | CTA above the fold | Had it: Instagram link and Donate button in the hero |
| 5 | Complete favicon set | **Added.** The live `favicon.ico` was an empty file; now `favicon.ico` (16/32/48), `apple-touch-icon.png` (180, on cream, not the tall logo), `icon-192.png`, `icon-512.png`, `site.webmanifest` |
| 6 | robots.txt | **Replaced.** The server had a generic one (10-second crawl delay, rules for WordPress folders the site does not have). Now: allow everything, point at the sitemap |
| 7 | sitemap.xml | **Added** (one page; add each new page to it) |
| 8 | Open Graph image | **Added** `og-image.jpg`, 1200x630: the taped logo, the name, what the company does and a backyard audience photo. It was the tall logo, which large link cards crop badly |
| 9 | Alt text on every image | Had it. The three film thumbnails have empty alt on purpose: the link text beside them names each film |
| 10 | Mobile breakpoints | Had them (checked at 390 and 1280) |
| 11 | Sticky mobile CTA | Not added. The menu is already sticky, Donate is not to change, and the menu needs its room for "Classes & drums" (B5d) |
| 12 | Loading states | Nothing to load slowly: images are lazy with fixed sizes, films show a poster and load on play |
| 13 | Form error states | No forms |
| 14 | Thank-you page | No forms; donations go to Venmo |
| 15 | Privacy policy | Not needed while the site collects nothing. Needed if B29 adds analytics or B5c adds a form |
| 16 | Terms and conditions | Not needed: nothing is sold or signed up for on the site |
| 17 | Cookie banner | Not needed: the site sets no cookies. Keep it that way (B29 picks cookieless analytics) |
| 18 | Analytics | **Nick decides** (B29). Search Console (B25) covers search with no script on the page |
| 19 | Real contact information | **Waiting on Nick's contact address** (B5a, B5d). Instagram is the only contact today |
| 20 | Compressed images | **Done.** `logo.png` 288 KB to 109 KB (256 colours, looks the same), the flier 259 KB to 198 KB; everything else was already small |

Also added: `<link rel="canonical">` (the site answers at `www.` too, with no redirect, so Google
could see two copies), and JSON-LD structured data saying the site belongs to a `TheaterGroup` named
Takes a Village LA in Van Nuys, with its logo and Instagram. To rebuild the share picture or the
icons: `.\tools\Build-SiteImages.ps1`.

## The plan

In order. "Nick" rows need an account, a decision or facts only Nick has; "session" rows a later
Claude session can do.

### 1. Get counted (this week)

- **B25 (Nick): Google Search Console and Bing Webmaster Tools.** Add `takesavillage.la` as a
  *domain* property in Search Console; it gives a TXT record to add in DreamHost's DNS panel. Then
  submit `https://takesavillage.la/sitemap.xml`. In Bing Webmaster Tools, choose "Import from Google
  Search Console". After a few days, check Pages (is the home page indexed?) and Performance (which
  searches show the site). This is the scoreboard for everything below.
- **Test the share card.** Paste `https://takesavillage.la/` into a draft Instagram story link,
  a text message and Facebook's Sharing Debugger to see the new picture (Facebook caches the old
  one until it is scraped again).
- **Point every profile at the site.** Instagram bio link, any Facebook page, Venmo profile,
  ticketing pages: all link to `https://takesavillage.la/`, and all use the same name, "Takes a
  Village LA".

### 2. Be findable on the map (this month)

- **B26 (Nick): Google Business Profile.** The strongest local lever, and free. Create it as a
  service-area business with the street address hidden (the address was taken off the flier on
  purpose, B9), area Van Nuys and the San Fernando Valley. Category "Performing arts group" or
  "Non-profit organization" (pick the closest Google offers). Add the website, the logo, photos
  from the archive, and post each event. Ask audience members to leave a review after a show.
  Verification may need a phone call or video; that is up to Nick.
- **Nonprofit listings.** If the company is a 501(c)(3), claim its Candid (GuideStar) profile and
  add the website; say "501(c)(3)" on the site and in the structured data (`nonprofitStatus`).

### 3. Give searches a page to land on (next 1 to 3 months)

One page can only rank for one cluster of searches. People look for things the site already does:

| Searches (examples) | Page that should answer |
|---|---|
| takes a village la, takes a village theater van nuys | Home (done) |
| drum circle los angeles, drum circle for kids san fernando valley, school drum circle assembly | Offerings, drum circles (B5c) |
| acting classes van nuys, kids acting class san fernando valley | Offerings, acting classes (B5c) |
| backyard theater los angeles, things to do in van nuys this weekend, *show name* van nuys | One page per production (B28) |
| inclusion week drum circle, arts in education los angeles | The archive (on the home page already) |

- **B5c (already planned): the Offerings page** is the biggest SEO gain on the site: it is the
  only place the drum-circle and class searches can land. Give it its own title and description
  ("Drum circles and acting classes in Van Nuys · Takes a Village LA"), one `h2` per offering, the
  area served in plain words, and add it to `sitemap.xml`.
- **B28 (session, when the next show is announced): a page per production**, for example
  `/next-show-name/`, with dates, times, venue area, price, how to get tickets, cast and credits,
  and `TheaterEvent` structured data. Event listings can then appear in Google's events results
  and on Maps. Link it from "What's next". When the run ends it stays up as the show's record and
  the home page moves it to Past Production, as it does now.
- **Words on the page.** Keep saying plainly "Van Nuys", "San Fernando Valley", "Los Angeles",
  "drum circle", "acting class", "nonprofit theater", in sentences people would read anyway. No
  keyword lists.

### 4. Earn links from people who know the company (ongoing)

Links from real local sites matter more than anything else off the page, and the archive is a list
of partners who already know the company: O'Melveny Elementary, CSUN, Special Camp, LACMA's Arts
& Healing Initiative, Northridge Fashion Center, Golden Hour Studio. Ask each, once, to link to
`takesavillage.la` from their event recap, newsletter or partner page. Also:

- List every show on free event calendars (Eventbrite or the ticketing page, BroadwayWorld's Los
  Angeles listings, the neighbourhood council and Patch calendars) with the site's link.
- Send a short note with a photo to Valley press (the Daily News covers the San Fernando Valley)
  before each opening.
- Cast and crew can link the show page from their own sites and bios.

### 5. Small technical follow-ups (session rows)

- **B27: redirect `www.` to the bare domain.** `https://www.takesavillage.la/` serves the page with
  a 200 instead of a 301. The canonical tag covers Google, but a redirect is cleaner. Needs an
  `.htaccess`; first check whether the server already has one (DreamHost may), and merge, never
  overwrite.
- **B30: self-host the three Google fonts.** Faster first paint (no connection to two Google hosts)
  and no visitor IPs sent to Google. Woff2 files in `fonts/`, `@font-face` in `site.css`, put
  lines.
- **B31: run PageSpeed Insights** on the live page at phone width once a quarter and fix anything
  red. Today the likely findings are the fonts (B30) and the hero logo, already reduced.

### 6. Measure (monthly, 10 minutes)

**B29 (Nick decides): analytics.** Search Console shows searches but not what visitors do. If Nick
wants visit counts and which links get clicked (Donate, Instagram), use a cookieless tool so no
banner is needed: GoatCounter (free for non-commercial sites) or Cloudflare Web Analytics (free).
Either needs an account Nick creates, then one script line on each page, and a short privacy note
(checklist item 15).

Each month, in Search Console:
- Pages indexed: home now; Offerings and show pages once they exist.
- Searches with impressions for "takes a village la" and the local terms in section 3.
- Clicks to the site, by page.
- In the Business Profile: views, calls and website clicks.

## Not worth doing here

- Blog posts written for keywords: the company's real news (each event) is the content; the
  archive and show pages carry it.
- Paid link building, directory spam or keyword-stuffed pages: risk with no return for a local
  theater.
- A cookie banner, terms page or sticky CTA "because sites have them".
