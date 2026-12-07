const ORIGIN = "https://j225smk7dj5ol7mr3fgh2q5afr2ax26uarvpafig2wvo3nbrqwiq.mainnet-1.datasprite-cdn.com/6JFdRs5ZrtszXGWUabs7eGHYG8FUZ8zq9ZWdBSqWaDMa/";
const SITE_URL = "https://ens.dynamiclab.workers.dev";
const ALLOWED_METHODS = new Set([
  "eth_call",
  "eth_blockNumber",
  "eth_chainId",
  "eth_getBalance",
  "eth_getTransactionReceipt",
  "eth_getLogs"
]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const OG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050811"/>
      <stop offset="100%" stop-color="#0a1229"/>
    </linearGradient>
    <linearGradient id="wave" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0052FF"/>
      <stop offset="50%" stop-color="#ff4da6"/>
      <stop offset="100%" stop-color="#0052FF"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g stroke="#1a2744" stroke-width="1" opacity="0.4">
    <line x1="0" y1="150" x2="1200" y2="150"/><line x1="0" y1="315" x2="1200" y2="315"/><line x1="0" y1="480" x2="1200" y2="480"/>
    <line x1="300" y1="0" x2="300" y2="630"/><line x1="600" y1="0" x2="600" y2="630"/><line x1="900" y1="0" x2="900" y2="630"/>
  </g>
  <path d="M0,450 Q150,330 300,450 T600,450 T900,450 T1200,450" fill="none" stroke="url(#wave)" stroke-width="5"/>
  <path d="M0,470 Q150,550 300,470 T600,470 T900,470 T1200,470" fill="none" stroke="#ff4da6" stroke-width="2" opacity="0.6"/>
  <rect x="70" y="70" width="330" height="44" rx="22" fill="#0052FF" fill-opacity="0.2" stroke="#0052FF" stroke-width="1.5"/>
  <circle cx="96" cy="92" r="7" fill="#0052FF"/>
  <text x="116" y="98" fill="#6699FF" font-family="monospace" font-size="20" font-weight="bold">DYNAMICLAB.BASE.ETH</text>
  <text x="70" y="220" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="800">DynamicLab</text>
  <text x="70" y="290" fill="#ff4da6" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700">True On-Chain Manifesto</text>
  <text x="70" y="360" fill="#94A3B8" font-family="monospace" font-size="24">100% Solidity + HTML5 Canvas &amp; Web Audio • Pure EVM Bytecode</text>
  <text x="70" y="565" fill="#64748B" font-family="monospace" font-size="20">Base Mainnet (8453) • Contract 0x3cd0...25D1 • Permanent Irys Storage</text>
</svg>`;

const META = `
<meta property="og:title" content="DynamicLab — True On-Chain Manifesto" />
<meta property="og:description" content="100% Solidity + HTML5 Canvas & Web Audio pink noise synthesizer stored directly inside EVM bytecode on Base Mainnet." />
<meta property="og:type" content="website" />
<meta property="og:url" content="${SITE_URL}" />
<meta property="og:image" content="${SITE_URL}/og.svg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="DynamicLab — True On-Chain Manifesto" />
<meta name="twitter:description" content="100% Solidity + HTML5/SVG on Base Mainnet (dynamiclab.base.eth)." />
<meta name="twitter:image" content="${SITE_URL}/og.svg" />
`;

export default {
  async fetch(request, env) {
    const u = new URL(request.url);

    if (u.pathname === "/rpc") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
      }
      if (!env.ALCHEMY_BASE_RPC) {
        return new Response(JSON.stringify({ error: "RPC secret not configured" }), {
          status: 500,
          headers: { ...CORS_HEADERS, "content-type": "application/json" }
        });
      }

      try {
        const body = await request.json();
        const requests = Array.isArray(body) ? body : [body];
        if (requests.length === 0 || requests.length > 10 || requests.some(r => !ALLOWED_METHODS.has(r?.method))) {
          return new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32601, message: "Method not allowed on public edge proxy" }, id: null }), {
            status: 403,
            headers: { ...CORS_HEADERS, "content-type": "application/json" }
          });
        }

        const rpcRes = await fetch(env.ALCHEMY_BASE_RPC, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await rpcRes.text();
        return new Response(data, {
          status: rpcRes.status,
          headers: { ...CORS_HEADERS, "content-type": "application/json" }
        });
      } catch {
        return new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32700, message: "Parse error" }, id: null }), {
          status: 400,
          headers: { ...CORS_HEADERS, "content-type": "application/json" }
        });
      }
    }

    if (u.pathname === "/og.svg") {
      return new Response(OG_SVG, {
        headers: {
          "content-type": "image/svg+xml;charset=UTF-8",
          "cache-control": "public, max-age=86400"
        }
      });
    }

    const res = await fetch(ORIGIN + (u.pathname === "/" ? "" : u.pathname.replace(/^\//, "")));
    const h = new Headers(res.headers);
    h.set("X-ENS-Domain", "dynamiclab.base.eth");

    const type = h.get("content-type") || "";
    if (type.includes("text/html")) {
      return new HTMLRewriter()
        .on("head", { element(el) { el.append(META, { html: true }); } })
        .transform(new Response(res.body, { status: res.status, headers: h }));
    }
    return new Response(res.body, { status: res.status, headers: h });
  }
};
