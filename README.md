# com-frcactus

Static site for https://frcactus.com, hosted on Cloudflare Workers (static assets).

- Site files live in `public/`.
- Deployment config is in `wrangler.jsonc` (Worker `frcactus`, custom domain `frcactus.com`).

## Deploy

```sh
npx wrangler login   # first time only
npx wrangler deploy
```

Preview URL: https://frcactus.frcactus.workers.dev
