import { renderLivePage } from "./live.js";
import { buildPreviewGif } from "./previewGif.js";

const headers = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

// The GIF only changes once a minute (its clock line), so it is rendered at
// most once per minute per theme and reused:
//  1. in this isolate's memory,
//  2. in Cloudflare's edge cache (shared by isolates in the same data center).
// When the current minute is not cached yet but an older GIF is, the older one
// is returned right away and the new one is rendered after the response
// (ctx.waitUntil). A slow or failed render then never shows up as a broken
// image on GitHub. Viewers still get "no-store", so the image stays live.
const memo = new Map() // theme -> { minute, bytes }

function minuteOf(now) {
  return Math.floor(now.getTime() / 60000)
}

function gifResponse(bytes) {
  return new Response(bytes, {
    status: 200,
    headers: { ...headers, "Content-Type": "image/gif" },
  });
}

function edgeCache() {
  try {
    return globalThis.caches?.default ?? null;
  } catch {
    return null;
  }
}

function cacheKey(url, theme, minute) {
  return new Request(`${url.origin}/__gif-cache/${theme}/${minute}`);
}

async function renderAndStore(url, theme, now) {
  const minute = minuteOf(now);
  const bytes = buildPreviewGif(theme, now);
  memo.set(theme, { minute, bytes });
  const cache = edgeCache();
  if (cache) {
    const store = (key, ttl) =>
      cache.put(
        key,
        new Response(bytes, {
          headers: { "Content-Type": "image/gif", "Cache-Control": `public, max-age=${ttl}` },
        }),
      );
    await Promise.all([
      store(cacheKey(url, theme, minute), 120),
      store(cacheKey(url, theme, "latest"), 86400),
    ]).catch(() => {});
  }
  return bytes;
}

async function previewGif(url, theme, ctx) {
  const now = new Date();
  const minute = minuteOf(now);

  const local = memo.get(theme);
  if (local && local.minute === minute) return gifResponse(local.bytes);

  const cache = edgeCache();
  if (cache) {
    const fresh = await cache.match(cacheKey(url, theme, minute)).catch(() => null);
    if (fresh) {
      const bytes = new Uint8Array(await fresh.arrayBuffer());
      memo.set(theme, { minute, bytes });
      return gifResponse(bytes);
    }
  }

  const stale = local?.bytes ??
    (cache
      ? await cache
          .match(cacheKey(url, theme, "latest"))
          .then((r) => (r ? r.arrayBuffer().then((b) => new Uint8Array(b)) : null))
          .catch(() => null)
      : null);

  if (stale && ctx?.waitUntil) {
    ctx.waitUntil(renderAndStore(url, theme, now).catch(() => {}));
    return gifResponse(stale);
  }

  return gifResponse(await renderAndStore(url, theme, now));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const theme = url.searchParams.get("theme") === "light" ? "light" : "dark";

    if (url.pathname === "/live" || url.pathname === "/terminal") {
      return renderLivePage();
    }

    if (url.pathname === "/preview.gif" || url.pathname === "/autoplay.gif") {
      if (request.method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers: { ...headers, "Content-Type": "image/gif" },
        });
      }
      return previewGif(url, theme, ctx);
    }

    return new Response("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=UTF-8" },
    });
  },
};
