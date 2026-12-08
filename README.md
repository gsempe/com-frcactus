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
  index.html          homepage (flags)
  flags/              es.svg, uk.svg
  _redirects          /privacy and /privacy.html -> /uk/privacy
  es/
    index.html        French Cactus SL (Spanish)
    en/index.html     French Cactus SL (English)
    privacidad.html   privacy policy (Spanish)
    privacy.html      privacy policy (English)
  uk/
    index.html        French Cactus LTD
    privacy.html      privacy policy
src/index.js          Worker: maps subdomains to their folder
wrangler.jsonc        Worker config and custom domains
```

## How the subdomains work

`src/index.js` runs before every request (`run_worker_first` in `wrangler.jsonc`):

- On `es.frcactus.com` / `uk.frcactus.com` it prefixes the path with `/es` / `/uk` and serves that file. Redirects (e.g. adding a trailing slash) stay on the subdomain.
- A path that already includes the folder (e.g. `es.frcactus.com/es/privacy`) redirects permanently to the clean URL (`es.frcactus.com/privacy`).
- Any other host (`frcactus.com`, `*.workers.dev`) is served unchanged.

The subdomains are attached as Worker custom domains in `wrangler.jsonc` (`routes`), so Cloudflare manages their DNS records and HTTPS certificates.

### Rules for editing pages

- Inside `public/es/` and `public/uk/`, use **relative links** (`privacy`, `en/`, `../`) so they work on both `frcactus.com/es/...` and `es.frcactus.com/...`.
- To add another country subdomain: create `public/<cc>/`, add the host to `HOST_PREFIX` in `src/index.js`, and add a `routes` entry in `wrangler.jsonc`.

## Deploy

```sh
npx wrangler login   # first time only
npx wrangler deploy
```

Preview URL: https://frcactus.frcactus.workers.dev
