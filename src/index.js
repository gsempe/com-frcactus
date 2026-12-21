// Serves the site, mapping country subdomains to their folder:
//   es.frcactus.com/...  ->  /es/...
//   uk.frcactus.com/...  ->  /uk/...
// Any other host (frcactus.com, workers.dev) is served as-is.
const HOST_PREFIX = {
  "es.frcactus.com": "/es",
  "uk.frcactus.com": "/uk",
};

// Shared files served from the site root on every host.
const SHARED_PREFIXES = ["/assets/", "/flags/"];

// The site is public but must not appear in search results.
// (Do not block crawlers in robots.txt: they must fetch pages to see this.)
const ROBOTS_HEADER = "noindex";

export default {
  async fetch(request, env) {
    const response = await route(request, env);
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", ROBOTS_HEADER);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

async function route(request, env) {
  const url = new URL(request.url);
  const prefix = HOST_PREFIX[url.hostname];
  if (!prefix || SHARED_PREFIXES.some((p) => url.pathname.startsWith(p))) {
    return env.ASSETS.fetch(request);
  }

  // es.frcactus.com/es/... -> redirect to the clean es.frcactus.com/...
  if (url.pathname === prefix || url.pathname.startsWith(prefix + "/")) {
    url.pathname = url.pathname.slice(prefix.length) || "/";
    return Response.redirect(url.toString(), 301);
  }

  const assetUrl = new URL(url);
  assetUrl.pathname = prefix + url.pathname;
  const response = await env.ASSETS.fetch(new Request(assetUrl, request));

  // Keep redirects (e.g. trailing slash) on the subdomain, without the prefix.
  const location = response.headers.get("Location");
  if (!location) return response;
  const target = new URL(location, assetUrl);
  if (target.hostname === url.hostname &&
      (target.pathname === prefix || target.pathname.startsWith(prefix + "/"))) {
    target.pathname = target.pathname.slice(prefix.length) || "/";
  }
  const headers = new Headers(response.headers);
  headers.set("Location", target.toString());
  return new Response(response.body, { status: response.status, headers });
}
