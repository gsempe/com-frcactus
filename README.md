# com-frcactus

Static site for https://frcactus.com, hosted on Cloudflare Workers (static assets).

## Domains

All three domains are served by the same Worker (`frcactus`):

| Domain | Serves | Content |
|---|---|---|
| `frcactus.com` | `public/` as-is | Homepage with flags linking to `es.frcactus.com` and `uk.frcactus.com` |
| `es.frcactus.com` | `public/es/` | French Cactus SL (Spanish by default, English under `/en/`) |
| `uk.frcactus.com` | `public/uk/` | French Cactus LTD |

So `es.frcactus.com/privacidad` serves the same file as `frcactus.com/es/privacidad`.

## Layout

```
public/
  index.html            frcactus.com homepage (both companies)
  assets/
    site.css            shared "Marinière" styles (colours, fonts, layout)
    projects/           project thumbnails (WebP, from each site's share image)
    logo.svg            logo mark (also the favicon)
    fonts/              self-hosted Fraunces + Inter (SIL OFL, see LICENSE.txt)
  flags/                es.svg, uk.svg
  _redirects            /privacy and /privacy.html -> /uk/privacy
  es/
    index.html          French Cactus SL home (Spanish, default)
    aviso-legal.html    legal notice (Spanish)
    privacidad.html     privacy policy (Spanish)
    privacy.html        privacy policy (English)
    en/index.html       French Cactus SL home (English)
    en/legal-notice.html legal notice (English)
  uk/
    index.html          French Cactus LTD
    privacy.html        privacy policy
src/index.js            Worker: maps subdomains to their folder
wrangler.jsonc          Worker config and custom domains
```

## Brand

"Marinière": navy `#1B2A4A`, poppy red `#D7263D`, cactus green `#3F7D5C`, cream `#FAF6EE`, sand `#E9DFC9`.
Headings in Fraunces, body text in Inter. Fonts are self-hosted (no Google Fonts requests).

## How the subdomains work

`src/index.js` runs before every request (`run_worker_first` in `wrangler.jsonc`):

- `/assets/` and `/flags/` are shared and served from the site root on every host.
- On `es.frcactus.com` / `uk.frcactus.com` it prefixes other paths with `/es` / `/uk` and serves that file. Redirects (e.g. adding a trailing slash) stay on the subdomain.
- A path that already includes the folder (e.g. `es.frcactus.com/es/privacy`) redirects permanently to the clean URL (`es.frcactus.com/privacy`).
- Any other host (`frcactus.com`, `*.workers.dev`) is served unchanged.

The subdomains are attached as Worker custom domains in `wrangler.jsonc` (`routes`), so Cloudflare manages their DNS records and HTTPS certificates.

### Rules for editing pages

- Inside `public/es/` and `public/uk/`, use **relative links** (`privacy`, `en/`, `../`) so they work on both `frcactus.com/es/...` and `es.frcactus.com/...`.
- To add another country subdomain: create `public/<cc>/`, add the host to `HOST_PREFIX` in `src/index.js`, and add a `routes` entry in `wrangler.jsonc`.

## Search engines

The site is public but **not indexed**: the Worker adds `X-Robots-Tag: noindex` to every response on every host.
Don't add a `Disallow` to `robots.txt` — crawlers must be able to fetch pages to see the `noindex`.
To allow indexing again, remove `ROBOTS_HEADER` handling in `src/index.js`.

## Deploy

```sh
npx wrangler login   # first time only
npx wrangler deploy
```

Preview URL: https://frcactus.frcactus.workers.dev
