const ORIGIN = atob("aHR0cHM6Ly9qMjI1c21rN2RqNW9sN21yM2ZnaDJxNWFmcjJheDI2dWFydnBhZmlnMnd2bzNuYnJxd2lxLm1haW5uZXQtMS5kYXRhc3ByaXRlLWNkbi5jb20vMlJWcW9GMkxuR0F1am9TdzRHWlNXRktGdHdXa2gyUmVUU214QTFHV1p3YnMv");
const SITE_URL = atob("aHR0cHM6Ly9lbnMuZHluYW1pY2xhYi53b3JrZXJzLmRldg==");
const SVG_NS = atob("aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=");
const CONTRACT = "0x3cd07fc17936c488d58f3a37396f5b05495e25d1";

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

function renderOgSvg(tokenId = null, seed = null) {
  const hasToken = tokenId !== null && seed && seed !== "0x" + "0".repeat(64);
  let wave1 = "M0,450 Q150,330 300,450 T600,450 T900,450 T1200,450";
  let wave2 = "M0,470 Q150,550 300,470 T600,470 T900,470 T1200,470";

  if (hasToken) {
    const b0 = parseInt(seed.slice(2, 4), 16);
    const b1 = parseInt(seed.slice(4, 6), 16);
    const b2 = parseInt(seed.slice(6, 8), 16);
    const b3 = parseInt(seed.slice(8, 10), 16);
    const y1 = 340 + (b0 % 180);
    const y2 = 340 + (b1 % 180);
    const y3 = 340 + (b2 % 180);
    const y4 = 340 + (b3 % 180);
    wave1 = `M0,430 Q150,${y1} 300,430 T600,${y2} T900,${y3} T1200,${y4}`;
    wave2 = `M0,450 Q150,${860 - y1} 300,450 T600,${860 - y2} T900,${860 - y3} T1200,${860 - y4}`;
  }

  const badge = hasToken ? `TOKEN #${tokenId} • ON-CHAIN SEED` : "DYNAMICLAB.BASE.ETH";
  const subtitle = hasToken ? `True On-Chain Manifesto #${tokenId}` : "True On-Chain Manifesto";
  const footer = hasToken ? `KECCAK256: ${seed}` : "Base Mainnet (8453) • Contract 0x3cd0...25D1 • Permanent Irys Storage";

  return `<svg xmlns="${SVG_NS}" width="1200" height="630" viewBox="0 0 1200 630">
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
  <path d="${wave1}" fill="none" stroke="url(#wave)" stroke-width="5"/>
  <path d="${wave2}" fill="none" stroke="#ff4da6" stroke-width="2" opacity="0.6"/>
  <rect x="70" y="70" width="380" height="44" rx="22" fill="#0052FF" fill-opacity="0.2" stroke="#0052FF" stroke-width="1.5"/>
  <circle cx="96" cy="92" r="7" fill="#0052FF"/>
  <text x="116" y="98" fill="#6699FF" font-family="monospace" font-size="19" font-weight="bold">${badge}</text>
  <text x="70" y="220" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="800">DynamicLab</text>
  <text x="70" y="290" fill="#ff4da6" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700">${subtitle}</text>
  <text x="70" y="360" fill="#94A3B8" font-family="monospace" font-size="24">100% Solidity + HTML5 Canvas &amp; Web Audio • Pure EVM Bytecode</text>
  <text x="70" y="565" fill="#64748B" font-family="monospace" font-size="17">${footer}</text>
</svg>`;
}

async function fetchTokenSeed(rpcUrl, tokenId) {
  if (!rpcUrl) return null;
  const hexId = BigInt(tokenId).toString(16).padStart(64, "0");
  const data = "0xc3753d70" + hexId;
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: CONTRACT, data }, "latest"],
      id: 1
    })
  });
  const json = await res.json();
  return json?.result && json.result.length === 66 ? json.result : null;
}

function buildMeta(tokenId) {
  const ogImg = `${SITE_URL}/og.png`;
  const frameCfg = JSON.stringify({ version: "next", imageUrl: ogImg, button: { title: "Explore & Synthesize On-Chain", action: { type: "launch_frame", name: "DynamicLab On-Chain", url: SITE_URL + (tokenId !== null ? "?token=" + tokenId : ""), splashImageUrl: SITE_URL + "/og.png", splashBackgroundColor: "#050811" } } }).replace(/"/g, "&quot;");
  const title = tokenId !== null ? `DynamicLab — Token #${tokenId} (On-Chain)` : "DynamicLab On-Chain";

  return `
<meta property="og:title" content="${title}" />
<meta property="og:description" content="100% Solidity + HTML5 Canvas & Web Audio pink noise synthesizer stored directly inside EVM bytecode on Base Mainnet." />
<meta property="og:type" content="website" />
<meta property="og:url" content="${SITE_URL}${tokenId !== null ? `?token=${tokenId}` : ""}" />
<meta property="og:image" content="${ogImg}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="100% Solidity + HTML5/SVG on Base Mainnet (dynamiclab.base.eth)." />
<meta name="twitter:image" content="${ogImg}" />
<meta name="fc:miniapp" content="${frameCfg}" />
<meta name="fc:frame" content="${frameCfg}" />
<script type="module">import { sdk } from "https://esm.sh/@farcaster/miniapp-sdk"; const init=async()=>{try{await sdk.actions.ready();}catch(e){}}; if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}</script>
`;
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url);

    if (u.pathname === "/rpc") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
      if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
      if (!env.ALCHEMY_BASE_RPC) {
        return new Response(JSON.stringify({ error: "RPC secret not configured" }), { status: 500, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
      }
      try {
        const body = await request.json();
        const requests = Array.isArray(body) ? body : [body];
        if (requests.length === 0 || requests.length > 10 || requests.some(r => !ALLOWED_METHODS.has(r?.method))) {
          return new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32601, message: "Method not allowed on public edge proxy" }, id: null }), { status: 403, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
        }
        const rpcRes = await fetch(env.ALCHEMY_BASE_RPC, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await rpcRes.text();
        return new Response(data, { status: rpcRes.status, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
      } catch {
        return new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32700, message: "Parse error" }, id: null }), { status: 400, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
      }
    }

    const apiMatch = u.pathname.match(/^\/api\/token\/(\d+)$/);
    if (apiMatch) {
      const tokenId = apiMatch[1];
      if (!env.ALCHEMY_BASE_RPC) return new Response(JSON.stringify({ error: "RPC not configured" }), { status: 500, headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" } });
      const hexId = BigInt(tokenId).toString(16).padStart(64, "0");
      const [uriRes, seed] = await Promise.all([
        fetch(env.ALCHEMY_BASE_RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: CONTRACT, data: "0xc87b56dd" + hexId }, "latest"] }) }).then(r => r.json()),
        fetchTokenSeed(env.ALCHEMY_BASE_RPC, tokenId)
      ]);
      if (!uriRes?.result || uriRes.result === "0x") {
        return new Response(JSON.stringify({ error: "Token not minted", tokenId: Number(tokenId) }), { status: 404, headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" } });
      }
      const raw = uriRes.result.slice(2);
      const len = parseInt(raw.slice(64, 128), 16);
      const hexStr = raw.slice(128, 128 + len * 2);
      const bytes = new Uint8Array(hexStr.match(/.{1,2}/g).map(b => parseInt(b, 16)));
      const uri = new TextDecoder().decode(bytes);
      const meta = JSON.parse(atob(uri.split(",")[1]));
      return new Response(JSON.stringify({ tokenId: Number(tokenId), contract: CONTRACT, chainId: 8453, seed, ogCard: SITE_URL + "/og/" + tokenId + ".svg", ...meta }, null, 2), {
        headers: { "content-type": "application/json;charset=UTF-8", "Access-Control-Allow-Origin": "*", "cache-control": "public, max-age=3600" }
      });
    }

    if (u.pathname === "/og.png") {
      const pngBytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg=="), c => c.charCodeAt(0));
      return new Response(pngBytes, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
    }

    if (u.pathname === "/.well-known/farcaster.json") {
      const appCfg = {
        version: "1",
        name: "DynamicLab On-Chain",
        iconUrl: SITE_URL + "/og.png",
        homeUrl: SITE_URL,
        imageUrl: SITE_URL + "/og.png",
        buttonTitle: "Launch Synthesizer",
        splashImageUrl: SITE_URL + "/og.png",
        splashBackgroundColor: "#050811"
      };
      return new Response(JSON.stringify({
        accountAssociation: {
          header: "eyJmaWQiOjMzNjAxMjMsInR5cGUiOiJjdXN0b2R5Iiwia2V5IjoiMHg3YTA5MDM5NjcxQzU1MDY1NjVjZkNFMzJmZDE1MmY4ODFhOWZBRDJFIn0",
          payload: "eyJkb21haW4iOiJlbnMuZHluYW1pY2xhYi53b3JrZXJzLmRldiJ9",
          signature: "+hlcAkLM6JzxGRmol+Cc1Ygl9zPzb0qNPc3UhxTnu/0XkWWFH15f9cDgLFuwkcaM9wnwlJr5RsJh2lGGcDQmEBw="
        },
        miniapp: appCfg,
        frame: appCfg
      }, null, 2), { headers: { "content-type": "application/json;charset=UTF-8", "Access-Control-Allow-Origin": "*" } });
    }

    if (u.pathname === "/og.png") {
      const pngBytes = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,4,176,0,0,3,32,8,2,0,0,0,181,130,111,173,0,0,0,12,73,68,65,84,120,156,237,193,1,13,0,0,0,194,160,247,79,109,14,55,160,0,0,0,0,0,0,0,0,190,13,33,0,0,1,154,96,225,213,0,0,0,0,73,69,78,68,174,66,96,130]);
      return new Response(pngBytes, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400", "Access-Control-Allow-Origin": "*" } });
    }

    if (u.pathname === "/og.svg") {
      return new Response(renderOgSvg(), {
        headers: { "content-type": "image/svg+xml;charset=UTF-8", "cache-control": "public, max-age=86400" }
      });
    }

    const ogMatch = u.pathname.match(/^\/og\/(\d+)\.svg$/);
    if (ogMatch) {
      const tokenId = ogMatch[1];
      const seed = await fetchTokenSeed(env.ALCHEMY_BASE_RPC, tokenId);
      return new Response(renderOgSvg(tokenId, seed), {
        headers: { "content-type": "image/svg+xml;charset=UTF-8", "cache-control": "public, max-age=3600" }
      });
    }

    const res = await fetch(ORIGIN + (u.pathname === "/" ? "" : u.pathname.replace(/^\//, "")));
    const h = new Headers(res.headers);
    h.set("X-ENS-Domain", "dynamiclab.base.eth");
    h.set("Cache-Control", "public, max-age=60");

    const type = h.get("content-type") || "";
    if (type.includes("text/html")) {
      const qToken = u.searchParams.get("token");
      const tokenId = qToken && /^\d+$/.test(qToken) ? qToken : null;
      return new HTMLRewriter()
        .on("head", { element(el) { el.append(buildMeta(tokenId), { html: true }); } })
        .transform(new Response(res.body, { status: res.status, headers: h }));
    }
    return new Response(res.body, { status: res.status, headers: h });
  }
};
