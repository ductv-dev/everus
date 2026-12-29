// Cloudflare serves the landing page and matching static files before calling this handler.
const slugPath = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const publicResource = /^\/(?:api\/(?:public|media)\/[a-z0-9-]+|_next\/static\/[a-zA-Z0-9_./-]+)$/;

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    const { pathname } = new URL(request.url);
    const slug = slugPath.exec(pathname)?.[1];
    const isCard = slug && slug.length >= 3 && slug.length <= 64;
    if (!isCard && !publicResource.test(pathname)) return env.ASSETS.fetch(request);

    // Only public GETs reach Studio. Never forward cookies or authentication headers.
    const path = isCard ? "/i/" + slug : pathname;
    const response = await env.STUDIO.fetch("https://studio.internal" + path);
    if (isCard && response.status === 404) return env.ASSETS.fetch(request);
    return response;
  },
};
