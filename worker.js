const ORIGIN = atob("aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6LzdMbzRYOHoxOUo4SHRlemdXWThHdnpFMXlyYmJZeW9ZeVZVREtRNmt1WmdE");
const SITE_URL = atob("aHR0cHM6Ly9keW5hbWljbGFiLmFydA==");
const SVG_NS = atob("aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=");
const SDK_URL = atob("aHR0cHM6Ly9lc20uc2gvQGZhcmNhc3Rlci9taW5pYXBwLXNkaw==");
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
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function makePng1200x800() {
  const W = 1200, H = 800;
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const out = new Uint8Array(12 + data.length);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
    return out;
  };
  const ihdr = new Uint8Array(13);
  const idv = new DataView(ihdr.buffer);
  idv.setUint32(0, W); idv.setUint32(4, H);
  ihdr[8] = 8; ihdr[9] = 2;
  const rowSize = 1 + W * 3;
  const raw = new Uint8Array(H * rowSize);
  for (let y = 0; y < H; y++) {
    const off = y * rowSize;
    raw[off] = 0;
    const isBand = (y > 360 && y < 440);
    const r = isBand ? 255 : 5, g = isBand ? 77 : 18, b = isBand ? 166 : 48;
    for (let x = 0; x < W; x++) {
      const p = off + 1 + x * 3;
      const border = (x > 60 && x < 1140 && (y === 60 || y === 740)) || (y > 60 && y < 740 && (x === 60 || x === 1140));
      raw[p] = border ? 0 : r; raw[p + 1] = border ? 82 : g; raw[p + 2] = border ? 255 : b;
    }
  }
  const blocks = [new Uint8Array([0x78, 0x01])];
  let s1 = 1, s2 = 0;
  for (let i = 0; i < raw.length; i++) { s1 = (s1 + raw[i]) % 65521; s2 = (s2 + s1) % 65521; }
  for (let pos = 0; pos < raw.length; pos += 65535) {
    const end = Math.min(pos + 65535, raw.length);
    const len = end - pos;
    const last = end === raw.length ? 1 : 0;
    const hdr = new Uint8Array([last, len & 0xff, (len >>> 8) & 0xff, (~len) & 0xff, ((~len) >>> 8) & 0xff]);
    blocks.push(hdr, raw.subarray(pos, end));
  }
  const adler = new Uint8Array(4);
  new DataView(adler.buffer).setUint32(0, ((s2 << 16) | s1) >>> 0);
  blocks.push(adler);
  const zLen = blocks.reduce((a, b) => a + b.length, 0);
  const zData = new Uint8Array(zLen);
  let zOff = 0;
  for (const b of blocks) { zData.set(b, zOff); zOff += b.length; }
  const sig = new Uint8Array([137,80,78,71,13,10,26,10]);
  const c1 = chunk("IHDR", ihdr), c2 = chunk("IDAT", zData), c3 = chunk("IEND", new Uint8Array(0));
  const png = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
  png.set(sig, 0); png.set(c1, sig.length); png.set(c2, sig.length + c1.length); png.set(c3, sig.length + c1.length + c2.length);
  return png;
}

function renderOgSvg(tokenId = null, seed = null) {
  const hasToken = tokenId !== null && seed && seed !== "0x" + "0".repeat(64);
  let wave1 = "M0,450 Q150,330 300,450 T600,450 T900,450 T1200,450";
  let wave2 = "M0,470 Q150,550 300,470 T600,470 T900,470 T1200,470";
  if (hasToken) {
    const b0 = parseInt(seed.slice(2, 4), 16), b1 = parseInt(seed.slice(4, 6), 16);
    const b2 = parseInt(seed.slice(6, 8), 16), b3 = parseInt(seed.slice(8, 10), 16);
    const y1 = 340 + (b0 % 180), y2 = 340 + (b1 % 180), y3 = 340 + (b2 % 180), y4 = 340 + (b3 % 180);
    wave1 = `M0,430 Q150,${y1} 300,430 T600,${y2} T900,${y3} T1200,${y4}`;
    wave2 = `M0,450 Q150,${860 - y1} 300,450 T600,${860 - y2} T900,${860 - y3} T1200,${860 - y4}`;
  }
  const badge = hasToken ? `TOKEN #${tokenId} • ON-CHAIN SEED` : "DYNAMICLAB.BASE.ETH";
  const subtitle = hasToken ? `True On-Chain Manifesto #${tokenId}` : "True On-Chain Manifesto";
  const footer = hasToken ? `KECCAK256: ${seed}` : "Base Mainnet (8453) • Contract 0x3cd0...25D1 • Permanent Irys Storage";

  return `<svg xmlns="${SVG_NS}" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050811"/><stop offset="100%" stop-color="#0a1229"/>
    </linearGradient>
    <linearGradient id="wave" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0052FF"/><stop offset="50%" stop-color="#ff4da6"/><stop offset="100%" stop-color="#0052FF"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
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
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: CONTRACT, data: "0xc3753d70" + hexId }, "latest"],
      id: 1
    })
  });
  const json = await res.json();
  return json?.result && json.result.length === 66 ? json.result : null;
}

function buildMeta(tokenId) {
  const ogImg = `${SITE_URL}/og.png`;
  const appUrl = SITE_URL + (tokenId !== null ? `?token=${tokenId}` : "");
  const title = tokenId !== null ? `DynamicLab — Token #${tokenId}` : "DynamicLab On-Chain";
  const miniappJson = JSON.stringify({
    version: "1",
    imageUrl: ogImg,
    button: {
      title: "Explore On-Chain",
      action: {
        type: "launch_miniapp",
        name: "DynamicLab On-Chain",
        url: appUrl,
        splashImageUrl: ogImg,
        splashBackgroundColor: "#050811"
      }
    }
  });
  const frameJson = JSON.stringify({
    version: "1",
    imageUrl: ogImg,
    button: {
      title: "Explore On-Chain",
      action: {
        type: "launch_frame",
        name: "DynamicLab On-Chain",
        url: appUrl,
        splashImageUrl: ogImg,
        splashBackgroundColor: "#050811"
      }
    }
  });
  return `
<meta property="og:title" content="${title}" />
<meta property="og:description" content="100% Solidity + HTML5 Canvas & Web Audio pink noise synthesizer stored directly inside EVM bytecode on Base Mainnet." />
<meta property="og:type" content="website" />
<meta property="og:url" content="${appUrl}" />
<meta property="og:image" content="${ogImg}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="800" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="100% Solidity + HTML5/SVG on Base Mainnet (dynamiclab.base.eth)." />
<meta name="twitter:image" content="${ogImg}" />
<meta name="fc:miniapp" content='${miniappJson}' />
<link rel="canonical" href="${SITE_URL}/" />
<meta name="robots" content="index, follow" />
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"DynamicLab — True On-Chain Manifesto","url":"${SITE_URL}/","description":"ERC-721 contract storing HTML5 Canvas, fallback SVG, and Web Audio pink noise synthesizer directly inside Solidity bytecode on Base Mainnet.","applicationCategory":"BlockchainApplication","author":{"@type":"Organization","name":"DynamicLab","alternateName":"dynamiclab.base.eth"}}</script>
<meta name="fc:frame" content='${frameJson}' />
<script type="module">
  import { sdk } from "${SDK_URL}";
  window.farcasterSdk = sdk; const callReady = async () => { try { await sdk.actions.ready(); if (!window.ethereum && sdk.wallet?.getEthereumProvider) { window.ethereum = await sdk.wallet.getEthereumProvider(); } } catch (e) {} };
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", callReady); } else { callReady(); }
</script>
`;
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    const p = u.pathname;

    if (p === "/api/studio/encode") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
      const b = request.method === "POST" ? await request.json().catch(()=>({})) : Object.fromEntries(u.searchParams);
      const name = String(b.name || "DynamicLab Artifact");
      const desc = String(b.description || "100% On-Chain NFT");
      const svg = b.svg || `<svg xmlns="${SVG_NS}" viewBox="0 0 400 400"><rect width="400" height="400" fill="#050811"/><circle cx="200" cy="200" r="95" fill="none" stroke="#0052FF" stroke-width="5"/></svg>`;
      const img = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
      const meta = { name, description: desc, image: img };
      if (b.irysAudioId) meta.animation_url = atob("aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6Lw==") + String(b.irysAudioId).trim();
      else if (b.audioBase64) meta.animation_url = String(b.audioBase64).startsWith("data:") ? b.audioBase64 : "data:audio/wav;base64," + b.audioBase64;
      const tokenURI = "data:application/json;base64," + btoa(unescape(encodeURIComponent(JSON.stringify(meta))));
      return new Response(JSON.stringify({ ok: true, imageUri: img, tokenURI, metadata: meta }, null, 2), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }

    if (p === "/api/studio/prepare-tx") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
      const b = await request.json().catch(() => ({}));
      const enc = (s) => {
        const bytes = new TextEncoder().encode(String(s || ""));
        const pad = Math.ceil(bytes.length / 32) * 32;
        const out = new Uint8Array(32 + pad);
        out[28] = (bytes.length >>> 24) & 255;
        out[29] = (bytes.length >>> 16) & 255;
        out[30] = (bytes.length >>> 8) & 255;
        out[31] = bytes.length & 255;
        out.set(bytes, 32);
        return Array.from(out).map(x => x.toString(16).padStart(2, "0")).join("");
      };
      const s1 = enc(b.name || "DynamicLab Artifact");
      const s2 = enc(b.symbol || "DLAB");
      const s3 = enc(b.tokenURI || "");
      const o1 = (96).toString(16).padStart(64, "0");
      const o2 = (96 + s1.length / 2).toString(16).padStart(64, "0");
      const o3 = (96 + (s1.length + s2.length) / 2).toString(16).padStart(64, "0");
      return new Response(JSON.stringify({
        ok: true,
        tx: {
          to: "0x7824832dd1508b51545C893CDC3252c3c9F3B9E0",
          value: "0x1c6bf52634000",
          data: "0xd2b6e78d" + o1 + o2 + o3 + s1 + s2 + s3
        }
      }), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
    }
    if (p === "/robots.txt") {
      return new Response(`User-agent: *\nAllow: /\nAllow: /whitepaper\nDisallow: /api/\nDisallow: /go/\nDisallow: /rpc\nSitemap: ${SITE_URL}/sitemap.xml`, {
        headers: { ...CORS_HEADERS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
      });
    }
    if (p === "/sitemap.xml") {
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>2026-12-13</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${SITE_URL}/whitepaper</loc><lastmod>2026-12-13</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>`, {
        headers: { ...CORS_HEADERS, "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }
      });
    }

    if (p === "/.well-known/farcaster.json") {
      const appObj = {
        version: "1",
        name: "DynamicLab On-Chain",
        iconUrl: `${SITE_URL}/og.png`,
        homeUrl: SITE_URL,
        imageUrl: `${SITE_URL}/og.png`,
        buttonTitle: "Launch Synthesizer",
        splashImageUrl: `${SITE_URL}/og.png`,
        splashBackgroundColor: "#050811"
      };
      return new Response(JSON.stringify({ accountAssociation: { header: "eyJmaWQiOjMzNjAxMjMsInR5cGUiOiJjdXN0b2R5Iiwia2V5IjoiMHg3YTA5MDM5NjcxQzU1MDY1NjVjZkNFMzJmZDE1MmY4ODFhOWZBRDJFIn0", payload: "eyJkb21haW4iOiJkeW5hbWljbGFiLmFydCJ9", signature: "KKuOzTPri+Z5YbaQzkHhfEu3GHqzSlo4n1fZw/LQTRAcDrUHhEkjbt0FaTKU0hGyj++KMy51gK3WSORtGL7UARs=" },
        miniapp: appObj, frame: appObj }, null, 2), {
        headers: { ...CORS_HEADERS, "content-type": "application/json;charset=UTF-8", "cache-control": "public, max-age=60" }
      });
    }

    if (p === "/rpc") {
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
if (p === "/whitepaper" || p === "/whitepaper/") {
      const wpUrl = atob("aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6L0FzcWhaYXBVWEREb3A1UHFkRURydWlZczlEd2NrSGhDVlZkaVVja3lFUTk2");
      const wpRes = await fetch(wpUrl);
      const md = await wpRes.text();
      if (u.searchParams.get("raw") === "1" || u.searchParams.get("download") === "1") {
        const headers = { ...CORS_HEADERS, "content-type": "text/markdown;charset=UTF-8", "cache-control": "public, max-age=3600" };
        if (u.searchParams.get("download") === "1") headers["content-disposition"] = "attachment; filename=\"DynamicLab-WhitePaper-v1.0.md\"";
        return new Response(md, { headers });
      }
      const escaped = md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DynamicLab — Technical White Paper v1.0</title><style>body{background:#050811;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;line-height:1.65;max-width:860px;margin:0 auto;padding:32px 20px}header{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:18px;margin-bottom:28px}.btn{background:#0052FF;color:#fff;text-decoration:none;padding:8px 16px;border-radius:8px;font-weight:600;font-size:14px}.btn-sec{background:#1e293b;color:#cbd5e1}pre{white-space:pre-wrap;word-wrap:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;background:#0a1229;border:1px solid #1e293b;padding:24px;border-radius:12px}</style></head><body><header><div><strong>DYNAMICLAB.BASE.ETH</strong><div style="color:#94a3b8;font-size:13px">Permanent Irys ID: AsqhZapUXDDop5PqdEDruiYs9DwckHhCVVdiUckyEQ96</div></div><div style="display:flex;gap:8px"><a class="btn btn-sec" href="/">← App</a><a class="btn btn-sec" href="/whitepaper?raw=1">Raw MD</a><a class="btn" href="/whitepaper?download=1">Download .MD</a></div></header><pre>${escaped}</pre></body></html>`;
      return new Response(html, { headers: { ...CORS_HEADERS, "content-type": "text/html;charset=UTF-8", "cache-control": "public, max-age=3600" } });
    }

    if (p === "/api/stats") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
      const rpc = env.ALCHEMY_BASE_RPC || atob("aHR0cHM6Ly9tYWlubmV0LmJhc2Uub3Jn");
      const registrar = "0x45e0cbd9986b70ef9bd729115fa04702521c00f8";
      const batch = [];
      for (let i = 0; i < 60; i++) {
        const hexId = BigInt(i).toString(16).padStart(64, "0");
        batch.push({ jsonrpc: "2.0", id: i, method: "eth_call", params: [{ to: CONTRACT, data: "0x6352211e" + hexId }, "latest"] });
      }
      batch.push({ jsonrpc: "2.0", id: 999, method: "eth_getLogs", params: [{ address: registrar, fromBlock: "0x0", toBlock: "latest" }] });
      const r = await fetch(rpc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(batch) });
      const results = await r.json();
      const owners = [];
      let logsCount = 0;
      if (Array.isArray(results)) {
        for (const item of results) {
          if (item.id === 999 && Array.isArray(item.result)) {
            logsCount = item.result.length;
          } else if (typeof item.id === "number" && item.id < 60 && item.result && item.result.length === 66) {
            owners.push({ tokenId: item.id, owner: "0x" + item.result.slice(26) });
          }
        }
      }
      owners.sort((a, b) => a.tokenId - b.tokenId);
      return new Response(JSON.stringify({
        network: "Base Mainnet (8453)",
        totalMinted: owners.length,
        claimedSubnames: logsCount,
        contracts: { nft: CONTRACT, relayer: "0x5bf41cea73dbf1888504f6e362a68a083c5b8139", registrar },
        whitepaper: { irysId: "AsqhZapUXDDop5PqdEDruiYs9DwckHhCVVdiUckyEQ96", url: `${SITE_URL}/whitepaper` },
        tokens: owners
      }, null, 2), { headers: { ...CORS_HEADERS, "content-type": "application/json;charset=UTF-8", "cache-control": "public, max-age=30" } });
    }

    if (p === "/og.png") {
return new Response(makePng1200x800(), {
headers: { ...CORS_HEADERS, "content-type": "image/png", "cache-control": "public, max-age=86400" }
});
}
if (p === "/og.svg") {
return new Response(renderOgSvg(), {
headers: { ...CORS_HEADERS, "content-type": "image/svg+xml;charset=UTF-8", "cache-control": "public, max-age=86400" }
});
}
if (p.startsWith("/og/") && p.endsWith(".svg")) {
const tokenId = p.slice(4, -4);
if (/^\d+$/.test(tokenId)) {
const seed = await fetchTokenSeed(env.ALCHEMY_BASE_RPC, tokenId);
return new Response(renderOgSvg(tokenId, seed), {
headers: { ...CORS_HEADERS, "content-type": "image/svg+xml;charset=UTF-8", "cache-control": "public, max-age=3600" }
});
}
}
if (p.startsWith("/api/token/")) {
const tokenId = p.slice(11);
if (/^\d+$/.test(tokenId)) {
if (!env.ALCHEMY_BASE_RPC) return new Response(JSON.stringify({ error: "RPC not configured" }), { status: 500, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
const hexId = BigInt(tokenId).toString(16).padStart(64, "0");
const [uriRes, seed] = await Promise.all([
fetch(env.ALCHEMY_BASE_RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: CONTRACT, data: "0xc87b56dd" + hexId }, "latest"] }) }).then(r => r.json()),
fetchTokenSeed(env.ALCHEMY_BASE_RPC, tokenId)
]);
if (!uriRes?.result || uriRes.result === "0x") {
return new Response(JSON.stringify({ error: "Token not minted", tokenId: Number(tokenId) }), { status: 404, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
}
const raw = uriRes.result.slice(2);
const len = parseInt(raw.slice(64, 128), 16);
const hexStr = raw.slice(128, 128 + len * 2);
const bytes = new Uint8Array(hexStr.match(/.{1,2}/g).map(b => parseInt(b, 16)));
const uri = new TextDecoder().decode(bytes);
const meta = JSON.parse(atob(uri.split(",")[1]));
const ogCardUrl = SITE_URL + "/og/" + tokenId + ".svg";
return new Response(JSON.stringify({ tokenId: Number(tokenId), contract: CONTRACT, chainId: 8453, seed, ogCard: ogCardUrl, ...meta }, null, 2), {
headers: { ...CORS_HEADERS, "content-type": "application/json;charset=UTF-8", "cache-control": "public, max-age=3600" }
});
}
}
let res = await fetch(p === "/" ? ORIGIN : ORIGIN + "/" + p.slice(1));
const h = new Headers(res.headers);
h.set("X-ENS-Domain", "dynamiclab.base.eth");
h.set("Cache-Control", "public, max-age=60");
h.delete("content-security-policy");
h.delete("x-frame-options");
const type = h.get("content-type") || "";
if (type.includes("text/html")) {
let html = (await res.text()).replace("process.env.SIG_CLAIM", "\"0xc5e28333\"").replace("to: CONTRACT, data: \"0x1249c58b\"", "to: \"0x5bf41cea73dbf1888504f6e362a68a083c5b8139\", data: \"0x1249c58b\"").replace("</body>", '<script>\n(function(){\n  const NFT_ADDR = "0x3cd07FC17936c488d58f3A37396f5b05495e25D1";\n  const RPC = \'https://mainnet.base.org\';\n  const SCAN = \'https://basescan.org/address/\';\n\n  async function getProvider() {\n    if (window.farcasterSdk && window.farcasterSdk.wallet && window.farcasterSdk.wallet.getEthereumProvider) {\n      try {\n        const fp = await window.farcasterSdk.wallet.getEthereumProvider();\n        if (fp) { window.ethereum = fp; return fp; }\n      } catch (_) {}\n    }\n    return window.ethereum || null;\n  }\n\n  async function getConnectedAccount() {\n    const prov = await getProvider();\n    if (!prov) return null;\n    try {\n      let accs = await prov.request({ method: "eth_accounts" }).catch(() => []);\n      if ((!accs || !accs.length) && window.farcasterSdk) {\n        accs = await prov.request({ method: "eth_requestAccounts" }).catch(() => []);\n      }\n      return (accs && accs[0]) ? accs[0].toLowerCase() : null;\n    } catch (_) { return null; }\n  }\n\n  async function checkOwner() {\n    const inp = document.getElementById("tokenIdInput");\n    const hint = document.getElementById("viewerHint");\n    const claimBtn = document.getElementById("claimBtn");\n    if (!inp || !hint) return;\n    const tid = parseInt(inp.value || "0", 10);\n    const hexId = BigInt(tid).toString(16).padStart(64, "0");\n    try {\n      const r = await fetch(RPC, {\n        method: "POST",\n        headers: {"Content-Type": "application/json"},\n        body: JSON.stringify({jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:NFT_ADDR,data:"0x6352211e"+hexId},"latest"]})\n      }).then(x => x.json());\n      if (r && r.result && r.result.length === 66) {\n        const owner = "0x" + r.result.slice(-40);\n        const short = owner.slice(0,6) + "..." + owner.slice(-4);\n        let badge = document.getElementById("ownerBadge");\n        if (!badge) {\n          badge = document.createElement("div");\n          badge.id = "ownerBadge";\n          badge.style.cssText = "font-size:0.82rem;color:#2dd4bf;text-align:center;margin-top:0.4rem;font-family:monospace;";\n          hint.after(badge);\n        }\n        badge.innerHTML = "Owner: <a href=\\"" + SCAN + owner + "\\" target=\\"_blank\\" style=\\"color:#34d399;text-decoration:underline;\\">" + short + "</a>";\n        const userAcc = await getConnectedAccount();\n        if (userAcc && userAcc === owner.toLowerCase()) {\n          badge.innerHTML += " • <strong>You own this token!</strong>";\n          if (claimBtn) { claimBtn.style.borderColor = "#34d399"; claimBtn.style.color = "#34d399"; }\n        } else if (claimBtn) {\n          claimBtn.style.borderColor = "#f472b6"; claimBtn.style.color = "#f472b6";\n        }\n      }\n    } catch (_) {}\n  }\n\n  function addMyTokenButton() {\n    const shareBtn = document.getElementById("shareBtn");\n    if (!shareBtn || document.getElementById("myTokenBtn")) return;\n    const btn = document.createElement("button");\n    btn.id = "myTokenBtn";\n    btn.innerText = "My Token";\n    btn.title = "Find and load your owned token";\n    btn.style.borderColor = "#2dd4bf";\n    btn.style.color = "#2dd4bf";\n    shareBtn.after(btn);\n\n    btn.onclick = async (e) => {\n      e.preventDefault();\n      const orig = btn.innerText;\n      btn.innerText = "Scanning...";\n      try {\n        const prov = await getProvider();\n        if (!prov) { btn.innerText = "No Wallet"; setTimeout(() => btn.innerText = orig, 1500); return; }\n        const accs = await prov.request({ method: "eth_requestAccounts" }).catch(() => []);\n        const me = accs && accs[0] ? accs[0].toLowerCase() : null;\n        if (!me) { btn.innerText = "Connect"; setTimeout(() => btn.innerText = orig, 1500); return; }\n\n        let foundId = null;\n        for (let id = 0; id <= 50; id++) {\n          const hexId = BigInt(id).toString(16).padStart(64, "0");\n          const r = await fetch(RPC, {\n            method: "POST",\n            headers: {"Content-Type": "application/json"},\n            body: JSON.stringify({jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:NFT_ADDR,data:"0x6352211e"+hexId},"latest"]})\n          }).then(x => x.json());\n          if (!r || !r.result || r.result.length !== 66) break;\n          const owner = "0x" + r.result.slice(-40).toLowerCase();\n          if (owner === me) foundId = id;\n        }\n        if (foundId !== null) {\n          const inp = document.getElementById("tokenIdInput");\n          if (inp) inp.value = foundId;\n          document.getElementById("loadBtn")?.click();\n          btn.innerText = "Found #" + foundId;\n        } else {\n          btn.innerText = "None yet";\n        }\n      } catch (_) {\n        btn.innerText = "Error";\n      }\n      setTimeout(() => { btn.innerText = orig; }, 2000);\n    };\n  }\n\n  addMyTokenButton();\n  setTimeout(checkOwner, 1000);\n  setTimeout(checkOwner, 2800);\n  document.getElementById("loadBtn")?.addEventListener("click", () => setTimeout(checkOwner, 600));\n  document.getElementById("mintBtn")?.addEventListener("click", () => setTimeout(checkOwner, 6500));\n})();\n</script></body>');
res = new Response(html, { status: res.status, headers: h });
const qToken = u.searchParams.get("token");
const tokenId = qToken && /^\d+$/.test(qToken) ? qToken : null;
return new HTMLRewriter()
.on("head", { element(el) { el.append(buildMeta(tokenId), { html: true }); } })
.on("body", { element(el) { el.append("<script>document.body.insertAdjacentHTML('beforeend', atob('PHN0eWxlPgojZGwtaHViLWJhcnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjE0cHggYXV0byA4cHg7cGFkZGluZzoxMHB4IDE0cHg7YmFja2dyb3VuZDpyZ2JhKDEwLDE4LDQxLDAuODUpO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEycHg7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDoxMHB4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7Y29sb3I6I2NiZDVlMX0KI2RsLWh1Yi1zdGF0cyBzcGFue2NvbG9yOiMzOGJkZjg7Zm9udC13ZWlnaHQ6NzAwfQojZGwtaHViLW5hdnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjEwcHggYXV0byAxNHB4O2Rpc3BsYXk6ZmxleDtnYXA6OHB4O2p1c3RpZnktY29udGVudDpjZW50ZXI7ZmxleC13cmFwOndyYXB9Ci5kbC10YWJ7YmFja2dyb3VuZDojMGYxNzJhO2NvbG9yOiM5NGEzYjg7Ym9yZGVyOjFweCBzb2xpZCAjMWUyOTNiO3BhZGRpbmc6N3B4IDE0cHg7Ym9yZGVyLXJhZGl1czo4cHg7Y3Vyc29yOnBvaW50ZXI7Zm9udC1zaXplOjEzcHg7Zm9udC13ZWlnaHQ6NjAwO3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtdGFiLmFjdGl2ZXtiYWNrZ3JvdW5kOiMwMDUyRkY7Y29sb3I6I2ZmZjtib3JkZXItY29sb3I6IzAwNTJGRn0KLmRsLXBhbmVse21heC13aWR0aDo3ODBweDttYXJnaW46MCBhdXRvIDI0cHg7cGFkZGluZzoxNnB4O2JhY2tncm91bmQ6cmdiYSgxMCwxOCw0MSwwLjc1KTtib3JkZXI6MXB4IHNvbGlkICMxZTI5M2I7Ym9yZGVyLXJhZGl1czoxNHB4O2Rpc3BsYXk6bm9uZX0KLmRsLXBhbmVsLmFjdGl2ZXtkaXNwbGF5OmJsb2NrfQouZGwtZ3JpZHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpbGwsbWlubWF4KDIxMHB4LDFmcikpO2dhcDoxNHB4O21hcmdpbi10b3A6MTJweH0KLmRsLWNhcmR7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEwcHg7b3ZlcmZsb3c6aGlkZGVuO3RyYW5zaXRpb246Ym9yZGVyLWNvbG9yIC4yc30KLmRsLWNhcmQ6aG92ZXJ7Ym9yZGVyLWNvbG9yOiMwMDUyRkZ9Ci5kbC1jYXJkIGltZ3t3aWR0aDoxMDAlO2hlaWdodDoxMTVweDtvYmplY3QtZml0OmNvdmVyO2Rpc3BsYXk6YmxvY2s7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgIzFlMjkzYn0KLmRsLWNhcmQtYm9keXtwYWRkaW5nOjEwcHg7Zm9udC1mYW1pbHk6bW9ub3NwYWNlO2ZvbnQtc2l6ZToxMnB4fQouZGwtcm93e2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7cGFkZGluZzoxMHB4IDEycHg7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjhweDttYXJnaW4tYm90dG9tOjhweDtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7ZmxleC13cmFwOndyYXA7Z2FwOjhweH0KLmRsLW1pbmktYnRue2JhY2tncm91bmQ6IzFlMjkzYjtjb2xvcjojZTJlOGYwO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtwYWRkaW5nOjVweCAxMHB4O2JvcmRlci1yYWRpdXM6NnB4O2N1cnNvcjpwb2ludGVyO2ZvbnQtc2l6ZToxMnB4O3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtbWluaS1idG46aG92ZXJ7Ym9yZGVyLWNvbG9yOiMzOGJkZjg7Y29sb3I6IzM4YmRmOH0KPC9zdHlsZT4KPHNjcmlwdD4KKGZ1bmN0aW9uKCl7CiAgY29uc3QgTkZUX0NPTlRSQUNUID0gIjB4M2NkMDdmYzE3OTM2YzQ4OGQ1OGYzYTM3Mzk2ZjViMDU0OTVlMjVkMSI7CiAgY29uc3QgUkVHSVNUUkFSID0gIjB4NDVlMGNiZDk5ODZiNzBlZjliZDcyOTExNWZhMDQ3MDI1MjFjMDBmOCI7CiAgY29uc3QgT1NfQkFTRSA9IGF0b2IoImFIUjBjSE02THk5dmNHVnVjMlZoTG1sdkwyRnpjMlYwY3k5aVlYTmxMdz09IikgKyBORlRfQ09OVFJBQ1QgKyAiLyI7CiAgY29uc3QgU0NBTl9BRERSID0gYXRvYigiYUhSMGNITTZMeTlpWVhObGMyTmhiaTV2Y21jdllXUmtjbVZ6Y3k4PSIpOwoKICBmdW5jdGlvbiBpbml0SHViKCkgewogICAgaWYgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1odWItYmFyIikpIHJldHVybjsKICAgIGNvbnN0IGgxID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcigiaDEiKSB8fCBkb2N1bWVudC5ib2R5LmZpcnN0RWxlbWVudENoaWxkOwogICAgY29uc3QgYmFyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBiYXIuaWQgPSAiZGwtaHViLWJhciI7CiAgICBiYXIuaW5uZXJIVE1MID0gYDxkaXYgaWQ9ImRsLWh1Yi1zdGF0cyI+TWludGVkOiA8c3BhbiBpZD0iZGwtc3RhdC1taW50ZWQiPi4uLjwvc3Bhbj4gJmJ1bGw7IEwyIFN1Ym5hbWVzOiA8c3BhbiBpZD0iZGwtc3RhdC1zdWIiPi4uLjwvc3Bhbj48L2Rpdj48ZGl2PjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iL3doaXRlcGFwZXIiPldoaXRlIFBhcGVyIHYxLjA8L2E+PC9kaXY+YDsKCiAgICBjb25zdCBuYXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG5hdi5pZCA9ICJkbC1odWItbmF2IjsKICAgIG5hdi5pbm5lckhUTUwgPSBgPGJ1dHRvbiBjbGFzcz0iZGwtdGFiIGFjdGl2ZSIgZGF0YS10YWI9InN5bnRoIj5MaXZlIFN5bnRoPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0iZ2FsbGVyeSI+V2ViMyBHYWxsZXJ5PC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0ibWFya2V0Ij5MMiBJZGVudGl0eSAmYW1wOyBNYXJrZXQ8L2J1dHRvbj5gOwoKICAgIGNvbnN0IGdhbFBhbmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBnYWxQYW5lbC5pZCA9ICJkbC1wYW5lbC1nYWxsZXJ5IjsKICAgIGdhbFBhbmVsLmNsYXNzTmFtZSA9ICJkbC1wYW5lbCI7CiAgICBnYWxQYW5lbC5pbm5lckhUTUwgPSBgPGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlciI+PHN0cm9uZz5Pbi1DaGFpbiBDb2xsZWN0aW9uIEdhbGxlcnk8L3N0cm9uZz48c3BhbiBzdHlsZT0iZm9udC1zaXplOjEycHg7Y29sb3I6Izk0YTNiOCI+Q2xpY2sgYW55IHRva2VuIHRvIGxvYWQgaXRzIEVWTSBhdWRpbyBzeW50aDwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1nYWxsZXJ5LWdyaWQiIGNsYXNzPSJkbC1ncmlkIj5Mb2FkaW5nIG9uLWNoYWluIHRva2Vucy4uLjwvZGl2PmA7CgogICAgY29uc3QgbWt0UGFuZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG1rdFBhbmVsLmlkID0gImRsLXBhbmVsLW1hcmtldCI7CiAgICBta3RQYW5lbC5jbGFzc05hbWUgPSAiZGwtcGFuZWwiOwogICAgbWt0UGFuZWwuaW5uZXJIVE1MID0gYDxkaXYgc3R5bGU9Im1hcmdpbi1ib3R0b206MTJweCI+PHN0cm9uZz5MMiBCYXNlbmFtZXMgUmVzb2x2ZXIgJmFtcDsgU2Vjb25kYXJ5IE1hcmtldDwvc3Ryb25nPjxkaXYgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiM5NGEzYjg7bWFyZ2luLXRvcDo0cHgiPkVhY2ggTkZUIHVubG9ja3MgPGNvZGUgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiZsdDtpZCZndDsuZHluYW1pY2xhYi5iYXNlLmV0aDwvY29kZT4gb24gQmFzZSBNYWlubmV0IHdpdGggemVybyByZW5ld2FsIGZlZXMuPC9kaXY+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo4cHg7bWFyZ2luLWJvdHRvbToxNHB4O2ZsZXgtd3JhcDp3cmFwIj48aW5wdXQgaWQ9ImRsLWNsYWltLWlkIiB0eXBlPSJudW1iZXIiIG1pbj0iMCIgcGxhY2Vob2xkZXI9IlRva2VuIElEIChlLmcuIDEpIiBzdHlsZT0iYmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtjb2xvcjojZmZmO3BhZGRpbmc6N3B4IDEwcHg7Ym9yZGVyLXJhZGl1czo4cHg7d2lkdGg6MTUwcHgiPjxidXR0b24gaWQ9ImRsLWNsYWltLWV4ZWMiIGNsYXNzPSJkbC10YWIgYWN0aXZlIj5DbGFpbSBMMiBTdWJuYW1lPC9idXR0b24+PHNwYW4gaWQ9ImRsLWNsYWltLXN0YXR1cyIgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiMyZGQ0YmY7YWxpZ24tc2VsZjpjZW50ZXIiPjwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1tYXJrZXQtbGlzdCI+TG9hZGluZyBMMiBpZGVudGl0aWVzLi4uPC9kaXY+YDsKCiAgICBoMS5hZnRlcihiYXIsIG5hdiwgZ2FsUGFuZWwsIG1rdFBhbmVsKTsKCiAgICBuYXYucXVlcnlTZWxlY3RvckFsbCgiLmRsLXRhYiIpLmZvckVhY2goYnRuID0+IHsKICAgICAgYnRuLm9uY2xpY2sgPSAoKSA9PiB7CiAgICAgICAgbmF2LnF1ZXJ5U2VsZWN0b3JBbGwoIi5kbC10YWIiKS5mb3JFYWNoKGIgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCJhY3RpdmUiKSk7CiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoImFjdGl2ZSIpOwogICAgICAgIGNvbnN0IHQgPSBidG4uZ2V0QXR0cmlidXRlKCJkYXRhLXRhYiIpOwogICAgICAgIGdhbFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoImFjdGl2ZSIsIHQgPT09ICJnYWxsZXJ5Iik7CiAgICAgICAgbWt0UGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgiYWN0aXZlIiwgdCA9PT0gIm1hcmtldCIpOwogICAgICB9OwogICAgfSk7CgogICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLWNsYWltLWV4ZWMiKS5vbmNsaWNrID0gYXN5bmMgKCkgPT4gewogICAgICBjb25zdCBzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1jbGFpbS1zdGF0dXMiKTsKICAgICAgY29uc3QgcmF3SWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2xhaW0taWQiKS52YWx1ZTsKICAgICAgaWYgKHJhd0lkID09PSAiIikgeyBzdC50ZXh0Q29udGVudCA9ICJFbnRlciBhIFRva2VuIElEIjsgcmV0dXJuOyB9CiAgICAgIHRyeSB7CiAgICAgICAgY29uc3QgcHJvdiA9ICh3aW5kb3cuZmFyY2FzdGVyU2RrICYmIHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0Py5nZXRFdGhlcmV1bVByb3ZpZGVyKSA/IGF3YWl0IHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0LmdldEV0aGVyZXVtUHJvdmlkZXIoKSA6IHdpbmRvdy5ldGhlcmV1bTsKICAgICAgICBpZiAoIXByb3YpIHsgc3QudGV4dENvbnRlbnQgPSAiQ29ubmVjdCB3YWxsZXQgZmlyc3QiOyByZXR1cm47IH0KICAgICAgICBjb25zdCBhY2NzID0gYXdhaXQgcHJvdi5yZXF1ZXN0KHsgbWV0aG9kOiAiZXRoX3JlcXVlc3RBY2NvdW50cyIgfSk7CiAgICAgICAgY29uc3QgaGV4SWQgPSBCaWdJbnQocmF3SWQpLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2NCwgIjAiKTsKICAgICAgICBzdC50ZXh0Q29udGVudCA9ICJDb25maXJtaW5nIHR4Li4uIjsKICAgICAgICBjb25zdCB0eCA9IGF3YWl0IHByb3YucmVxdWVzdCh7IG1ldGhvZDogImV0aF9zZW5kVHJhbnNhY3Rpb24iLCBwYXJhbXM6IFt7IGZyb206IGFjY3NbMF0sIHRvOiBSRUdJU1RSQVIsIGRhdGE6ICIweGM1ZTI4MzMzIiArIGhleElkIH1dIH0pOwogICAgICAgIHN0LnRleHRDb250ZW50ID0gIkNsYWltZWQhIFR4OiAiICsgdHguc2xpY2UoMCwgMTApICsgIi4uLiI7CiAgICAgIH0gY2F0Y2ggKGUpIHsKICAgICAgICBzdC50ZXh0Q29udGVudCA9IGU/Lm1lc3NhZ2U/LnNsaWNlKDAsIDQ4KSB8fCAiVHggcmVqZWN0ZWQiOwogICAgICB9CiAgICB9OwoKICAgIGZldGNoKCIvYXBpL3N0YXRzIikudGhlbihyID0+IHIuanNvbigpKS50aGVuKGRhdGEgPT4gewogICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtc3RhdC1taW50ZWQiKS50ZXh0Q29udGVudCA9IGRhdGEudG90YWxNaW50ZWQgPz8gMDsKICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLXN0YXQtc3ViIikudGV4dENvbnRlbnQgPSBkYXRhLmNsYWltZWRTdWJuYW1lcyA/PyAwOwogICAgICBjb25zdCB0b2tlbnMgPSBkYXRhLnRva2VucyB8fCBbXTsKICAgICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1nYWxsZXJ5LWdyaWQiKTsKICAgICAgY29uc3QgbUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtbWFya2V0LWxpc3QiKTsKICAgICAgaWYgKCF0b2tlbnMubGVuZ3RoKSB7IGdyaWQudGV4dENvbnRlbnQgPSAiTm8gdG9rZW5zIGZvdW5kLiI7IHJldHVybjsgfQogICAgICBncmlkLmlubmVySFRNTCA9IHRva2Vucy5tYXAodCA9PiB7CiAgICAgICAgY29uc3Qgc2hvcnQgPSB0Lm93bmVyLnNsaWNlKDAsIDYpICsgIi4uLiIgKyB0Lm93bmVyLnNsaWNlKC00KTsKICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9ImRsLWNhcmQiPjxpbWcgc3JjPSIvb2cvJHt0LnRva2VuSWR9LnN2ZyIgbG9hZGluZz0ibGF6eSIgYWx0PSJUb2tlbiAjJHt0LnRva2VuSWR9Ij48ZGl2IGNsYXNzPSJkbC1jYXJkLWJvZHkiPjxkaXYgc3R5bGU9ImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjttYXJnaW4tYm90dG9tOjZweCI+PHN0cm9uZyBzdHlsZT0iY29sb3I6I2ZmZiI+VG9rZW4gIyR7dC50b2tlbklkfTwvc3Ryb25nPjxzcGFuIHN0eWxlPSJjb2xvcjojMzhiZGY4Ij4ke3QudG9rZW5JZH0uZHluYW1pY2xhYi5iYXNlLmV0aDwvc3Bhbj48L2Rpdj48ZGl2IHN0eWxlPSJjb2xvcjojOTRhM2I4O21hcmdpbi1ib3R0b206OHB4Ij5Pd25lcjogPGEgaHJlZj0iJHtTQ0FOX0FERFJ9JHt0Lm93bmVyfSIgdGFyZ2V0PSJfYmxhbmsiIHN0eWxlPSJjb2xvcjojMmRkNGJmIj4ke3Nob3J0fTwvYT48L2Rpdj48ZGl2IHN0eWxlPSJkaXNwbGF5OmZsZXg7Z2FwOjZweCI+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9InZhciBpPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2tlbklkSW5wdXQnKTtpZihpKXtpLnZhbHVlPSR7dC50b2tlbklkfTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9hZEJ0bicpPy5jbGljaygpO2RvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXRhYj1zeW50aF0nKT8uY2xpY2soKTt9Ij5Mb2FkPC9idXR0b24+PGEgY2xhc3M9ImRsLW1pbmktYnRuIiBocmVmPSIke09TX0JBU0V9JHt0LnRva2VuSWR9IiB0YXJnZXQ9Il9ibGFuayI+T3BlblNlYTwvYT48L2Rpdj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgICAgbUxpc3QuaW5uZXJIVE1MID0gdG9rZW5zLm1hcCh0ID0+IHsKICAgICAgICBjb25zdCBzaG9ydCA9IHQub3duZXIuc2xpY2UoMCwgNikgKyAiLi4uIiArIHQub3duZXIuc2xpY2UoLTQpOwogICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz0iZGwtcm93Ij48ZGl2PjxzdHJvbmcgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiR7dC50b2tlbklkfS5keW5hbWljbGFiLmJhc2UuZXRoPC9zdHJvbmc+IDxzcGFuIHN0eWxlPSJjb2xvcjojNjQ3NDhiIj4mcmFycjs8L3NwYW4+IDxhIGhyZWY9IiR7U0NBTl9BRERSfSR7dC5vd25lcn0iIHRhcmdldD0iX2JsYW5rIiBzdHlsZT0iY29sb3I6I2NiZDVlMSI+JHtzaG9ydH08L2E+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo2cHgiPjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iJHtPU19CQVNFfSR7dC50b2tlbklkfSIgdGFyZ2V0PSJfYmxhbmsiPlRyYWRlIG9uIE9wZW5TZWE8L2E+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9ImRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkbC1jbGFpbS1pZCcpLnZhbHVlPSR7dC50b2tlbklkfSI+U2VsZWN0ICMke3QudG9rZW5JZH08L2J1dHRvbj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgIH0pLmNhdGNoKCgpID0+IHt9KTsKICB9CiAgaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICJsb2FkaW5nIikgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigiRE9NQ29udGVudExvYWRlZCIsIGluaXRIdWIpOwogIGVsc2UgaW5pdEh1YigpOwp9KSgpOwo8L3NjcmlwdD4='));</script>\n<script>document.body.insertAdjacentHTML('beforeend', atob('PHN0eWxlPgojZGwtaHViLWJhcnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjE0cHggYXV0byA4cHg7cGFkZGluZzoxMHB4IDE0cHg7YmFja2dyb3VuZDpyZ2JhKDEwLDE4LDQxLDAuODUpO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEycHg7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDoxMHB4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7Y29sb3I6I2NiZDVlMX0KI2RsLWh1Yi1zdGF0cyBzcGFue2NvbG9yOiMzOGJkZjg7Zm9udC13ZWlnaHQ6NzAwfQojZGwtaHViLW5hdnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjEwcHggYXV0byAxNHB4O2Rpc3BsYXk6ZmxleDtnYXA6OHB4O2p1c3RpZnktY29udGVudDpjZW50ZXI7ZmxleC13cmFwOndyYXB9Ci5kbC10YWJ7YmFja2dyb3VuZDojMGYxNzJhO2NvbG9yOiM5NGEzYjg7Ym9yZGVyOjFweCBzb2xpZCAjMWUyOTNiO3BhZGRpbmc6N3B4IDE0cHg7Ym9yZGVyLXJhZGl1czo4cHg7Y3Vyc29yOnBvaW50ZXI7Zm9udC1zaXplOjEzcHg7Zm9udC13ZWlnaHQ6NjAwO3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtdGFiLmFjdGl2ZXtiYWNrZ3JvdW5kOiMwMDUyRkY7Y29sb3I6I2ZmZjtib3JkZXItY29sb3I6IzAwNTJGRn0KLmRsLXBhbmVse21heC13aWR0aDo3ODBweDttYXJnaW46MCBhdXRvIDI0cHg7cGFkZGluZzoxNnB4O2JhY2tncm91bmQ6cmdiYSgxMCwxOCw0MSwwLjc1KTtib3JkZXI6MXB4IHNvbGlkICMxZTI5M2I7Ym9yZGVyLXJhZGl1czoxNHB4O2Rpc3BsYXk6bm9uZX0KLmRsLXBhbmVsLmFjdGl2ZXtkaXNwbGF5OmJsb2NrfQouZGwtZ3JpZHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpbGwsbWlubWF4KDIxMHB4LDFmcikpO2dhcDoxNHB4O21hcmdpbi10b3A6MTJweH0KLmRsLWNhcmR7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEwcHg7b3ZlcmZsb3c6aGlkZGVuO3RyYW5zaXRpb246Ym9yZGVyLWNvbG9yIC4yc30KLmRsLWNhcmQ6aG92ZXJ7Ym9yZGVyLWNvbG9yOiMwMDUyRkZ9Ci5kbC1jYXJkIGltZ3t3aWR0aDoxMDAlO2hlaWdodDoxMTVweDtvYmplY3QtZml0OmNvdmVyO2Rpc3BsYXk6YmxvY2s7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgIzFlMjkzYn0KLmRsLWNhcmQtYm9keXtwYWRkaW5nOjEwcHg7Zm9udC1mYW1pbHk6bW9ub3NwYWNlO2ZvbnQtc2l6ZToxMnB4fQouZGwtcm93e2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7cGFkZGluZzoxMHB4IDEycHg7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjhweDttYXJnaW4tYm90dG9tOjhweDtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7ZmxleC13cmFwOndyYXA7Z2FwOjhweH0KLmRsLW1pbmktYnRue2JhY2tncm91bmQ6IzFlMjkzYjtjb2xvcjojZTJlOGYwO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtwYWRkaW5nOjVweCAxMHB4O2JvcmRlci1yYWRpdXM6NnB4O2N1cnNvcjpwb2ludGVyO2ZvbnQtc2l6ZToxMnB4O3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtbWluaS1idG46aG92ZXJ7Ym9yZGVyLWNvbG9yOiMzOGJkZjg7Y29sb3I6IzM4YmRmOH0KPC9zdHlsZT4KPHNjcmlwdD4KKGZ1bmN0aW9uKCl7CiAgY29uc3QgTkZUX0NPTlRSQUNUID0gIjB4M2NkMDdmYzE3OTM2YzQ4OGQ1OGYzYTM3Mzk2ZjViMDU0OTVlMjVkMSI7CiAgY29uc3QgUkVHSVNUUkFSID0gIjB4NDVlMGNiZDk5ODZiNzBlZjliZDcyOTExNWZhMDQ3MDI1MjFjMDBmOCI7CiAgY29uc3QgT1NfQkFTRSA9IGF0b2IoImFIUjBjSE02THk5dmNHVnVjMlZoTG1sdkwyRnpjMlYwY3k5aVlYTmxMdz09IikgKyBORlRfQ09OVFJBQ1QgKyAiLyI7CiAgY29uc3QgU0NBTl9BRERSID0gYXRvYigiYUhSMGNITTZMeTlpWVhObGMyTmhiaTV2Y21jdllXUmtjbVZ6Y3k4PSIpOwoKICBmdW5jdGlvbiBpbml0SHViKCkgewogICAgaWYgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1odWItYmFyIikpIHJldHVybjsKICAgIGNvbnN0IGgxID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcigiaDEiKSB8fCBkb2N1bWVudC5ib2R5LmZpcnN0RWxlbWVudENoaWxkOwogICAgY29uc3QgYmFyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBiYXIuaWQgPSAiZGwtaHViLWJhciI7CiAgICBiYXIuaW5uZXJIVE1MID0gYDxkaXYgaWQ9ImRsLWh1Yi1zdGF0cyI+TWludGVkOiA8c3BhbiBpZD0iZGwtc3RhdC1taW50ZWQiPi4uLjwvc3Bhbj4gJmJ1bGw7IEwyIFN1Ym5hbWVzOiA8c3BhbiBpZD0iZGwtc3RhdC1zdWIiPi4uLjwvc3Bhbj48L2Rpdj48ZGl2PjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iL3doaXRlcGFwZXIiPldoaXRlIFBhcGVyIHYxLjA8L2E+PC9kaXY+YDsKCiAgICBjb25zdCBuYXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG5hdi5pZCA9ICJkbC1odWItbmF2IjsKICAgIG5hdi5pbm5lckhUTUwgPSBgPGJ1dHRvbiBjbGFzcz0iZGwtdGFiIGFjdGl2ZSIgZGF0YS10YWI9InN5bnRoIj5MaXZlIFN5bnRoPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0iZ2FsbGVyeSI+V2ViMyBHYWxsZXJ5PC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0ibWFya2V0Ij5MMiBJZGVudGl0eSAmYW1wOyBNYXJrZXQ8L2J1dHRvbj5gOwoKICAgIGNvbnN0IGdhbFBhbmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBnYWxQYW5lbC5pZCA9ICJkbC1wYW5lbC1nYWxsZXJ5IjsKICAgIGdhbFBhbmVsLmNsYXNzTmFtZSA9ICJkbC1wYW5lbCI7CiAgICBnYWxQYW5lbC5pbm5lckhUTUwgPSBgPGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlciI+PHN0cm9uZz5Pbi1DaGFpbiBDb2xsZWN0aW9uIEdhbGxlcnk8L3N0cm9uZz48c3BhbiBzdHlsZT0iZm9udC1zaXplOjEycHg7Y29sb3I6Izk0YTNiOCI+Q2xpY2sgYW55IHRva2VuIHRvIGxvYWQgaXRzIEVWTSBhdWRpbyBzeW50aDwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1nYWxsZXJ5LWdyaWQiIGNsYXNzPSJkbC1ncmlkIj5Mb2FkaW5nIG9uLWNoYWluIHRva2Vucy4uLjwvZGl2PmA7CgogICAgY29uc3QgbWt0UGFuZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG1rdFBhbmVsLmlkID0gImRsLXBhbmVsLW1hcmtldCI7CiAgICBta3RQYW5lbC5jbGFzc05hbWUgPSAiZGwtcGFuZWwiOwogICAgbWt0UGFuZWwuaW5uZXJIVE1MID0gYDxkaXYgc3R5bGU9Im1hcmdpbi1ib3R0b206MTJweCI+PHN0cm9uZz5MMiBCYXNlbmFtZXMgUmVzb2x2ZXIgJmFtcDsgU2Vjb25kYXJ5IE1hcmtldDwvc3Ryb25nPjxkaXYgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiM5NGEzYjg7bWFyZ2luLXRvcDo0cHgiPkVhY2ggTkZUIHVubG9ja3MgPGNvZGUgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiZsdDtpZCZndDsuZHluYW1pY2xhYi5iYXNlLmV0aDwvY29kZT4gb24gQmFzZSBNYWlubmV0IHdpdGggemVybyByZW5ld2FsIGZlZXMuPC9kaXY+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo4cHg7bWFyZ2luLWJvdHRvbToxNHB4O2ZsZXgtd3JhcDp3cmFwIj48aW5wdXQgaWQ9ImRsLWNsYWltLWlkIiB0eXBlPSJudW1iZXIiIG1pbj0iMCIgcGxhY2Vob2xkZXI9IlRva2VuIElEIChlLmcuIDEpIiBzdHlsZT0iYmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtjb2xvcjojZmZmO3BhZGRpbmc6N3B4IDEwcHg7Ym9yZGVyLXJhZGl1czo4cHg7d2lkdGg6MTUwcHgiPjxidXR0b24gaWQ9ImRsLWNsYWltLWV4ZWMiIGNsYXNzPSJkbC10YWIgYWN0aXZlIj5DbGFpbSBMMiBTdWJuYW1lPC9idXR0b24+PHNwYW4gaWQ9ImRsLWNsYWltLXN0YXR1cyIgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiMyZGQ0YmY7YWxpZ24tc2VsZjpjZW50ZXIiPjwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1tYXJrZXQtbGlzdCI+TG9hZGluZyBMMiBpZGVudGl0aWVzLi4uPC9kaXY+YDsKCiAgICBoMS5hZnRlcihiYXIsIG5hdiwgZ2FsUGFuZWwsIG1rdFBhbmVsKTsKCiAgICBuYXYucXVlcnlTZWxlY3RvckFsbCgiLmRsLXRhYiIpLmZvckVhY2goYnRuID0+IHsKICAgICAgYnRuLm9uY2xpY2sgPSAoKSA9PiB7CiAgICAgICAgbmF2LnF1ZXJ5U2VsZWN0b3JBbGwoIi5kbC10YWIiKS5mb3JFYWNoKGIgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCJhY3RpdmUiKSk7CiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoImFjdGl2ZSIpOwogICAgICAgIGNvbnN0IHQgPSBidG4uZ2V0QXR0cmlidXRlKCJkYXRhLXRhYiIpOwogICAgICAgIGdhbFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoImFjdGl2ZSIsIHQgPT09ICJnYWxsZXJ5Iik7CiAgICAgICAgbWt0UGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgiYWN0aXZlIiwgdCA9PT0gIm1hcmtldCIpOwogICAgICB9OwogICAgfSk7CgogICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLWNsYWltLWV4ZWMiKS5vbmNsaWNrID0gYXN5bmMgKCkgPT4gewogICAgICBjb25zdCBzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1jbGFpbS1zdGF0dXMiKTsKICAgICAgY29uc3QgcmF3SWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2xhaW0taWQiKS52YWx1ZTsKICAgICAgaWYgKHJhd0lkID09PSAiIikgeyBzdC50ZXh0Q29udGVudCA9ICJFbnRlciBhIFRva2VuIElEIjsgcmV0dXJuOyB9CiAgICAgIHRyeSB7CiAgICAgICAgY29uc3QgcHJvdiA9ICh3aW5kb3cuZmFyY2FzdGVyU2RrICYmIHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0Py5nZXRFdGhlcmV1bVByb3ZpZGVyKSA/IGF3YWl0IHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0LmdldEV0aGVyZXVtUHJvdmlkZXIoKSA6IHdpbmRvdy5ldGhlcmV1bTsKICAgICAgICBpZiAoIXByb3YpIHsgc3QudGV4dENvbnRlbnQgPSAiQ29ubmVjdCB3YWxsZXQgZmlyc3QiOyByZXR1cm47IH0KICAgICAgICBjb25zdCBhY2NzID0gYXdhaXQgcHJvdi5yZXF1ZXN0KHsgbWV0aG9kOiAiZXRoX3JlcXVlc3RBY2NvdW50cyIgfSk7CiAgICAgICAgY29uc3QgaGV4SWQgPSBCaWdJbnQocmF3SWQpLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2NCwgIjAiKTsKICAgICAgICBzdC50ZXh0Q29udGVudCA9ICJDb25maXJtaW5nIHR4Li4uIjsKICAgICAgICBjb25zdCB0eCA9IGF3YWl0IHByb3YucmVxdWVzdCh7IG1ldGhvZDogImV0aF9zZW5kVHJhbnNhY3Rpb24iLCBwYXJhbXM6IFt7IGZyb206IGFjY3NbMF0sIHRvOiBSRUdJU1RSQVIsIGRhdGE6ICIweGM1ZTI4MzMzIiArIGhleElkIH1dIH0pOwogICAgICAgIHN0LnRleHRDb250ZW50ID0gIkNsYWltZWQhIFR4OiAiICsgdHguc2xpY2UoMCwgMTApICsgIi4uLiI7CiAgICAgIH0gY2F0Y2ggKGUpIHsKICAgICAgICBzdC50ZXh0Q29udGVudCA9IGU/Lm1lc3NhZ2U/LnNsaWNlKDAsIDQ4KSB8fCAiVHggcmVqZWN0ZWQiOwogICAgICB9CiAgICB9OwoKICAgIGZldGNoKCIvYXBpL3N0YXRzIikudGhlbihyID0+IHIuanNvbigpKS50aGVuKGRhdGEgPT4gewogICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtc3RhdC1taW50ZWQiKS50ZXh0Q29udGVudCA9IGRhdGEudG90YWxNaW50ZWQgPz8gMDsKICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLXN0YXQtc3ViIikudGV4dENvbnRlbnQgPSBkYXRhLmNsYWltZWRTdWJuYW1lcyA/PyAwOwogICAgICBjb25zdCB0b2tlbnMgPSBkYXRhLnRva2VucyB8fCBbXTsKICAgICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1nYWxsZXJ5LWdyaWQiKTsKICAgICAgY29uc3QgbUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtbWFya2V0LWxpc3QiKTsKICAgICAgaWYgKCF0b2tlbnMubGVuZ3RoKSB7IGdyaWQudGV4dENvbnRlbnQgPSAiTm8gdG9rZW5zIGZvdW5kLiI7IHJldHVybjsgfQogICAgICBncmlkLmlubmVySFRNTCA9IHRva2Vucy5tYXAodCA9PiB7CiAgICAgICAgY29uc3Qgc2hvcnQgPSB0Lm93bmVyLnNsaWNlKDAsIDYpICsgIi4uLiIgKyB0Lm93bmVyLnNsaWNlKC00KTsKICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9ImRsLWNhcmQiPjxpbWcgc3JjPSIvb2cvJHt0LnRva2VuSWR9LnN2ZyIgbG9hZGluZz0ibGF6eSIgYWx0PSJUb2tlbiAjJHt0LnRva2VuSWR9Ij48ZGl2IGNsYXNzPSJkbC1jYXJkLWJvZHkiPjxkaXYgc3R5bGU9ImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjttYXJnaW4tYm90dG9tOjZweCI+PHN0cm9uZyBzdHlsZT0iY29sb3I6I2ZmZiI+VG9rZW4gIyR7dC50b2tlbklkfTwvc3Ryb25nPjxzcGFuIHN0eWxlPSJjb2xvcjojMzhiZGY4Ij4ke3QudG9rZW5JZH0uZHluYW1pY2xhYi5iYXNlLmV0aDwvc3Bhbj48L2Rpdj48ZGl2IHN0eWxlPSJjb2xvcjojOTRhM2I4O21hcmdpbi1ib3R0b206OHB4Ij5Pd25lcjogPGEgaHJlZj0iJHtTQ0FOX0FERFJ9JHt0Lm93bmVyfSIgdGFyZ2V0PSJfYmxhbmsiIHN0eWxlPSJjb2xvcjojMmRkNGJmIj4ke3Nob3J0fTwvYT48L2Rpdj48ZGl2IHN0eWxlPSJkaXNwbGF5OmZsZXg7Z2FwOjZweCI+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9InZhciBpPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2tlbklkSW5wdXQnKTtpZihpKXtpLnZhbHVlPSR7dC50b2tlbklkfTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9hZEJ0bicpPy5jbGljaygpO2RvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXRhYj1zeW50aF0nKT8uY2xpY2soKTt9Ij5Mb2FkPC9idXR0b24+PGEgY2xhc3M9ImRsLW1pbmktYnRuIiBocmVmPSIke09TX0JBU0V9JHt0LnRva2VuSWR9IiB0YXJnZXQ9Il9ibGFuayI+T3BlblNlYTwvYT48L2Rpdj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgICAgbUxpc3QuaW5uZXJIVE1MID0gdG9rZW5zLm1hcCh0ID0+IHsKICAgICAgICBjb25zdCBzaG9ydCA9IHQub3duZXIuc2xpY2UoMCwgNikgKyAiLi4uIiArIHQub3duZXIuc2xpY2UoLTQpOwogICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz0iZGwtcm93Ij48ZGl2PjxzdHJvbmcgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiR7dC50b2tlbklkfS5keW5hbWljbGFiLmJhc2UuZXRoPC9zdHJvbmc+IDxzcGFuIHN0eWxlPSJjb2xvcjojNjQ3NDhiIj4mcmFycjs8L3NwYW4+IDxhIGhyZWY9IiR7U0NBTl9BRERSfSR7dC5vd25lcn0iIHRhcmdldD0iX2JsYW5rIiBzdHlsZT0iY29sb3I6I2NiZDVlMSI+JHtzaG9ydH08L2E+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo2cHgiPjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iJHtPU19CQVNFfSR7dC50b2tlbklkfSIgdGFyZ2V0PSJfYmxhbmsiPlRyYWRlIG9uIE9wZW5TZWE8L2E+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9ImRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkbC1jbGFpbS1pZCcpLnZhbHVlPSR7dC50b2tlbklkfSI+U2VsZWN0ICMke3QudG9rZW5JZH08L2J1dHRvbj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgIH0pLmNhdGNoKCgpID0+IHt9KTsKICB9CiAgaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICJsb2FkaW5nIikgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigiRE9NQ29udGVudExvYWRlZCIsIGluaXRIdWIpOwogIGVsc2UgaW5pdEh1YigpOwp9KSgpOwo8L3NjcmlwdD4='));</script>\n<script>\n(function(){\n  function mountStudio(){\n    const nav=document.getElementById('dl-hub-nav'),mkt=document.getElementById('dl-panel-market');\n    if(!nav||!mkt||document.getElementById('dl-panel-studio'))return;\n    const b=document.createElement('button');b.className='dl-tab';b.setAttribute('data-tab','studio');b.textContent='NFT Studio';nav.appendChild(b);\n    const d=document.createElement('div');d.id='dl-panel-studio';d.className='dl-panel';\n    d.innerHTML=`<div style='margin-bottom:10px'><strong style='color:#fff'>NFT Generator Studio (100% On-Chain / Zero Backend)</strong><div style='font-size:12px;color:#94a3b8'>Encode SVG + Audio (Irys ID or Base64) &amp; Deploy ERC-721 on Base</div></div>\n    <div style='display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px'>\n      <input id='st-name' value='DynamicLab Studio #1' placeholder='Name' style='flex:1;min-width:140px;background:#050811;border:1px solid #334155;color:#fff;padding:7px;border-radius:8px'>\n      <input id='st-irys' placeholder='Irys Audio TX ID (optional)' style='flex:1;min-width:180px;background:#050811;border:1px solid #334155;color:#fff;padding:7px;border-radius:8px;font-family:monospace'><select id='st-synth' style='background:#050811;border:1px solid #334155;color:#2dd4bf;padding:7px;border-radius:8px;font-size:12px'><option value=''>Audio: Irys / File</option><option value='river'>Render: River Nature (On-Chain)</option><option value='cosmos'>Render: Cosmos Drone (On-Chain)</option></select>\n      <button id='st-seed' type='button' class='dl-mini-btn'>New Seed SVG</button>\n    </div>\n    <div style='display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:12px;color:#94a3b8'>\n      <label>Files (SVG + Audio): <input id='st-svgf' type='file' accept='.svg,audio/*' multiple></label>\n      <label>Audio (&lt;15KB): <input id='st-audf' type='file' accept='audio/*'></label>\n    </div>\n    <div style='display:flex;gap:10px;align-items:center;margin-bottom:10px'>\n      <div id='st-prev' style='width:72px;height:72px;border:1px solid #334155;border-radius:8px;overflow:hidden;flex-shrink:0'></div>\n      <div style='display:flex;gap:6px;flex-wrap:wrap'>\n        <button id='st-deploy' type='button' class='dl-tab active'>Deploy Collection (0.0005 ETH)</button>\n        <button id='st-cp-uri' type='button' class='dl-mini-btn'>Copy tokenURI</button>\n        <button id='st-cp-sol' type='button' class='dl-mini-btn'>Copy Solidity</button>\n        <span id='st-msg' style='font-family:monospace;font-size:12px;color:#2dd4bf;align-self:center'></span>\n      </div>\n    </div>\n    <audio id='st-player' controls style='display:block;width:100%;height:36px;margin-bottom:8px'></audio><button id='st-play-synth' type='button' class='dl-mini-btn' style='display:none;width:100%;margin-bottom:8px;border-color:#2dd4bf;color:#2dd4bf'>PLAY ON-CHAIN SYNTH</button><div style='font-size:11px;color:#94a3b8;line-height:1.45;margin-bottom:8px;padding:8px;background:#0a0f1d;border-radius:8px'><strong style='color:#e2e8f0'>How to Mint Your ERC-721 Collection:</strong> 1) Upload an SVG or generate a seed. 2) Pick an <em>On-Chain Render</em> synth or paste an <em>Irys Audio TX ID</em> (keeps contract &lt;20KB EIP-170 limit). 3) Click <em>Deploy Collection (0.0005 ETH)</em> to deploy your own contract on Base &amp; mint Token #0.</div><div id='st-list' style='background:#050811;border:1px solid #1e293b;border-radius:8px;padding:8px;margin-bottom:8px;font-family:monospace;font-size:11px;color:#94a3b8;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between'><span>Factory v2: <a href='https://basescan.org/address/0x7824832dd1508b51545C893CDC3252c3c9F3B9E0#code' target='_blank' style='color:#38bdf8;text-decoration:underline'>0x7824...B9E0</a></span><span style='display:flex;gap:6px;align-items:center'><select id='st-showcase' style='background:#0f172a;border:1px solid #334155;color:#e2e8f0;padding:4px 8px;border-radius:6px;font-size:11px'><option value='0xb1702b54fd021a8226b60af29465d68f457c5fdf'>#0 (v2) Bluejay #1</option><option value='0x893318CaBDa5e70CeD71A7206fBafC7320E560aB'>#0 DynamicLab M2M #1</option><option value='0xb03FAEbDCa4F551859d549087805426f7CaeFC9B'>#1 Space Drum #1</option><option value='0x67B901aa1Df21244B682165098f681D6026Eacbc'>#2 Cosmic Steel Drum #1</option><option value='0x42227bc7744E98b8A373Cae2338640d38a4B9946'>#3 Orbit Echoes #1</option><option value='0x13B4f941eA9fE457EF9C02EDC2518448E240938a'>#4 Riverside Nature #1</option><option value='0x3A1E38a3a12FD73b7aD694FE98E2AEcf0Ce8E0c0'>#5 Riverside Nature #1 (v2)</option></select><a id='st-os-link' href='https://opensea.io/assets/base/0xb1702b54fd021a8226b60af29465d68f457c5fdf' target='_blank' class='dl-mini-btn'>OpenSea</a></span></div><textarea id='st-out' rows='4' readonly style='width:100%;box-sizing:border-box;background:#050811;border:1px solid #1e293b;color:#94a3b8;font-family:monospace;font-size:11px;padding:8px;border-radius:8px'></textarea>`;\n    mkt.after(d);\n    nav.querySelectorAll('.dl-tab').forEach(btn=>{btn.onclick=()=>{nav.querySelectorAll('.dl-tab').forEach(x=>x.classList.remove('active'));btn.classList.add('active');const t=btn.getAttribute('data-tab');document.getElementById('dl-panel-gallery')?.classList.toggle('active',t==='gallery');document.getElementById('dl-panel-market')?.classList.toggle('active',t==='market');document.getElementById('dl-panel-studio')?.classList.toggle('active',t==='studio');};});\n    let svgTxt='',audB64='',uri='',sol='';\n    const b64=s=>btoa(unescape(encodeURIComponent(s)));\n    function build(){\n      const name=document.getElementById('st-name').value||'Artifact';\n      const img='data:image/svg+xml;base64,'+b64(svgTxt);\n      const pv=document.getElementById('st-prev');pv.innerHTML=svgTxt;const sEl=pv.querySelector('svg');if(sEl){sEl.style.width='100%';sEl.style.height='100%';}\n      const meta={name,description:'100% On-Chain Artifact via DynamicLab Studio',image:img};\n      const tx=document.getElementById('st-irys').value.trim(),sy=document.getElementById('st-synth')?.value||'';if(tx){meta.animation_url=atob('aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6Lw==')+tx;}else if(sy||(audB64&&audB64.length>15000)){const mode=sy||'river';const html=`<!doctype html><html><body style='margin:0;background:#050811;display:flex;align-items:center;justify-content:center;height:100vh;font-family:monospace;color:#2dd4bf'><button id='b' style='padding:14px 24px;border-radius:99px;border:1px solid #2dd4bf;background:transparent;color:#2dd4bf;font-size:14px;cursor:pointer'>PLAY ON-CHAIN ${mode.toUpperCase()}</button><script>let ctx,on=0;document.getElementById('b').onclick=()=>{if(on){ctx.close();on=0;b.textContent='PLAY ON-CHAIN';return;}ctx=new(window.AudioContext||window.webkitAudioContext)();const n=ctx.createScriptProcessor(4096,1,1);let b0=0,b1=0,t=0;n.onaudioprocess=e=>{const o=e.outputBuffer.getChannelData(0);for(let i=0;i<o.length;i++){t+=1/ctx.sampleRate;const w=Math.random()*2-1;b0=0.99*b0+w*0.03;b1=0.95*b1+w*0.05;o[i]='${mode}'==='cosmos'?Math.sin(6.28*110*t)*0.15+Math.sin(6.28*164.8*t)*0.1:(b0+b1)*(0.6+0.4*Math.sin(6.28*1.2*t));}};n.connect(ctx.destination);on=1;b.textContent='STOP RENDER';};<'+'/script></body></html>`;meta.animation_url='data:text/html;base64,'+b64(html);}else if(audB64){meta.animation_url=audB64;}uri='data:application/json;base64,'+b64(JSON.stringify(meta));\n      sol='// SPDX-License-Identifier: MIT\\npragma solidity ^0.8.20;\\nimport \\'@openzeppelin/contracts/token/ERC721/ERC721.sol\\';\\ncontract DynamicLabArtifact is ERC721 { uint256 public nextId; constructor() ERC721(\\''+name.replace(/'/g,'')+'\\',\\'DLAB\\'){} event MetadataUpdate(uint256 _tokenId); mapping(uint256=>string) private _customURIs; function mint() external { _mint(msg.sender,nextId++); } function mintCustom(string calldata u) external { uint256 id=nextId++; _mint(msg.sender,id); _customURIs[id]=u; emit MetadataUpdate(id); } function tokenURI(uint256 id) public view override returns(string memory){ _requireOwned(id); return \\''+uri+'\\'; } }';\n      const pl=document.getElementById('st-player'),sb=document.getElementById('st-play-synth');if(pl&&sb){if(meta.animation_url&&meta.animation_url.startsWith('data:text/html')){pl.style.display='none';sb.style.display='block';const m=document.getElementById('st-synth')?.value||'river';sb.textContent='PLAY ON-CHAIN '+m.toUpperCase();sb.onclick=()=>{if(window.__dlCtx){window.__dlCtx.close();window.__dlCtx=null;sb.textContent='PLAY ON-CHAIN '+m.toUpperCase();return;}const cx=new(window.AudioContext||window.webkitAudioContext)();window.__dlCtx=cx;const nd=cx.createScriptProcessor(4096,1,1);let b0=0,b1=0,t=0;nd.onaudioprocess=e=>{const o=e.outputBuffer.getChannelData(0);for(let i=0;i<o.length;i++){t+=1/cx.sampleRate;const w=Math.random()*2-1;b0=0.99*b0+w*0.03;b1=0.95*b1+w*0.05;o[i]=m==='cosmos'?Math.sin(6.28*110*t)*0.15+Math.sin(6.28*164.8*t)*0.1:(b0+b1)*(0.6+0.4*Math.sin(6.28*1.2*t));}};nd.connect(cx.destination);sb.textContent='STOP '+m.toUpperCase();};}else if(meta.animation_url){sb.style.display='none';pl.style.display='block';if(meta.animation_url.startsWith('data:')){const parts=meta.animation_url.split(','),mime=parts[0].split(':')[1].split(';')[0],bin=atob(parts[1]),arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);pl.src=URL.createObjectURL(new Blob([arr],{type:mime}));}else{pl.src=meta.animation_url;}pl.load();}else{sb.style.display='none';}}document.getElementById('st-out').value=uri;\n      document.getElementById('st-msg').textContent=uri.length+' bytes';\n    }\n    function seedSvg(){const h=Math.floor(Math.random()*360),r=50+Math.floor(Math.random()*60),ns=atob('aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=');svgTxt=`<svg xmlns='${ns}' viewBox='0 0 400 400'><rect width='400' height='400' fill='#050811'/><circle cx='200' cy='200' r='${r}' fill='none' stroke='hsl(${h},85%,60%)' stroke-width='5'/></svg>`;build();}\n    document.getElementById('st-seed').onclick=seedSvg;const scSel=document.getElementById('st-showcase'),osLnk=document.getElementById('st-os-link');if(scSel&&osLnk){scSel.onchange=()=>{osLnk.href='https://opensea.io/assets/base/'+scSel.value;};}\n    document.getElementById('st-name').oninput=build;\n    document.getElementById('st-irys').oninput=build;document.getElementById('st-synth').onchange=build;\n    document.getElementById('st-svgf').onchange=e=>{Array.from(e.target.files||[]).forEach(f=>{const r=new FileReader();if(f.name.endsWith('.svg')||f.type.includes('svg')){r.onload=()=>{svgTxt=r.result;build();};r.readAsText(f);}else if(f.type.startsWith('audio/')){r.onload=()=>{audB64=r.result;build();};r.readAsDataURL(f);}});};\n    document.getElementById('st-audf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{audB64=r.result;build();};r.readAsDataURL(f);};\n    document.getElementById('st-cp-uri').onclick=async()=>{await navigator.clipboard.writeText(uri);document.getElementById('st-msg').textContent='Copied tokenURI!';};\n    document.getElementById('st-cp-sol').onclick=async()=>{document.getElementById('st-out').value=sol;await navigator.clipboard.writeText(sol);document.getElementById('st-msg').textContent='Copied Solidity!';};\n    const __dlProviders=[];window.addEventListener('eip6963:announceProvider',e=>{if(e&&e.detail&&e.detail.provider)__dlProviders.push(e.detail);});window.dispatchEvent(new Event('eip6963:requestProvider'));document.getElementById('st-deploy').onclick=async()=>{const msg=document.getElementById('st-msg');try{if(uri.length>20000){msg.textContent='Too large ('+uri.length+'B > 20KB). Use Irys ID or Render preset.';return;}msg.textContent='Preparing tx...';const prep=await fetch('/api/studio/prepare-tx',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:document.getElementById('st-name').value||'DynamicLab Artifact',symbol:'DLAB',tokenURI:uri})}).then(r=>r.json());window.dispatchEvent(new Event('eip6963:requestProvider'));await new Promise(r=>setTimeout(r,120));const picked=__dlProviders.find(x=>/metamask|rabby/i.test(x&&x.info&&x.info.name||''))||__dlProviders.find(x=>/coinbase/i.test(x&&x.info&&x.info.name||''))||__dlProviders[0];const pv=picked?picked.provider:window.ethereum;if(!pv||typeof pv.request!=='function'){msg.textContent='No EIP-6963 wallet found';return;}const ac=await pv.request({method:'eth_requestAccounts'});msg.textContent='Confirm in '+(picked&&picked.info&&picked.info.name||'Wallet')+'...';try{await pv.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x2105'}]});}catch(_){}let estGas='0x6acfc0';try{const g=await pv.request({method:'eth_estimateGas',params:[{from:ac[0],to:prep.tx.to,value:prep.tx.value,data:prep.tx.data}]});if(g)estGas='0x'+Math.ceil(Number(BigInt(g))*1.25).toString(16);}catch(_){}const tx=await pv.request({method:'eth_sendTransaction',params:[{from:ac[0],to:prep.tx.to,value:prep.tx.value,data:prep.tx.data,chainId:'0x2105',gas:estGas}]});msg.textContent='Deployed! Tx: '+String(tx).slice(0,14)+'...';}catch(e){const em=(e&&e.message)||(e&&e.error&&e.error.message)||JSON.stringify(e)||'Wallet error';msg.textContent=String(em).slice(0,65);}};seedSvg();\n  }\n  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountStudio);else mountStudio();\n  setTimeout(mountStudio,800);\n})();\n</script><!-- shareBtnFix -->\n<script>\n(function() {\n  function initShare() {\n    var btn = document.getElementById(\"shareBtn\");\n    if (!btn) return;\n    btn.onclick = async function(e) {\n      e.preventDefault();\n      var inp = document.getElementById(\"tokenIdInput\");\n      var id = parseInt((inp && inp.value) || \"0\", 10);\n      var url = \"https://dynamiclab.art?token=\" + id;\n      var hint = document.getElementById(\"viewerHint\");\n\n      try {\n        var loc = new URL(location.href);\n        loc.searchParams.set(\"token\", id);\n        history.replaceState(null, \"\", loc);\n      } catch (_) {}\n\n      try {\n        var sdk = window.farcasterSdk || window.sdk;\n        if (sdk && sdk.actions && sdk.actions.composeCast) {\n          await sdk.actions.composeCast({\n            text: \"Explore Token #\" + id + \" — 100% on-chain HTML5 Canvas & Web Audio synth on Base \" + url,\n            embeds: [url]\n          });\n          if (hint) hint.innerHTML = \"Opened Farcaster cast for <strong>Token #\" + id + \"</strong>!\";\n          return;\n        }\n      } catch (_) {}\n\n      var ok = false;\n      try {\n        if (navigator.clipboard && navigator.clipboard.writeText) {\n          await navigator.clipboard.writeText(url);\n          ok = true;\n        }\n      } catch (_) {}\n\n      if (!ok) {\n        var ta = document.createElement(\"textarea\");\n        ta.value = url;\n        ta.setAttribute(\"readonly\", \"\");\n        ta.style.position = \"fixed\";\n        ta.style.opacity = \"0\";\n        document.body.appendChild(ta);\n        ta.focus();\n        ta.select();\n        try { ok = document.execCommand(\"copy\"); } catch (_) {}\n        document.body.removeChild(ta);\n      }\n\n      var orig = btn.innerText;\n      btn.innerText = ok ? \"Copied!\" : \"Failed\";\n      setTimeout(function() { btn.innerText = orig; }, 1800);\n      if (hint) {\n        hint.innerHTML = ok\n          ? \"Copied shareable link for <strong>Token #\" + id + \"</strong> (with dynamic OG card)!\"\n          : \"Copy link: <code>\" + url + \"</code>\";\n      }\n    };\n  }\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", initShare);\n  } else {\n    initShare();\n  }\n})();\n</script>", { html: true }); } })
.transform(new Response(res.body, { status: res.status, headers: h }));
}
return new Response(res.body, { status: res.status, headers: h });
}
};
