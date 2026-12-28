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
  window.farcasterSdk = sdk; const callReady = async () => { try { await sdk.actions.ready(); if (await sdk.isInMiniApp() && sdk.wallet?.getEthereumProvider) { window.ethereum = await sdk.wallet.getEthereumProvider(); } } catch (e) {} };
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", callReady); } else { callReady(); }
</script>
`;
}

export default {
  async fetch(request, env) {
    // === 1. PROXY RPC BASE MAINNET (/rpc) ===
    {
      const _u = new URL(request.url);
      if (_u.pathname === "/rpc") {
        if (request.method === "OPTIONS") {
          return new Response(null, {
            headers: {
              "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type"
            }
          });
        }
        if (request.method === "POST") {
          try {
            const body = await request.text();
            const rpcTarget = env.ALCHEMY_BASE_RPC || "/rpc";
            const rpcRes = await fetch(rpcTarget, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body
            });
            const data = await rpcRes.text();
            return new Response(data, {
              status: rpcRes.status,
              headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
              }
            });
          } catch (e) {
            return new Response(JSON.stringify({ error: e.message }), { status: 502 });
          }
        }
      }

      // === 2. PROXY GEMINI (/api/gemini) ===
      if (_u.pathname === "/api/gemini" && request.method === "OPTIONS") {
        return new Response(null, {
          headers: {
            "Access-Control-Allow-Origin": "https://dynamiclab.art",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
          }
        });
      }
      if (_u.pathname === "/api/gemini" && request.method === "POST") {
        try {
          if (!env.GEMINI_API_KEY) {
            return new Response(JSON.stringify({ error: "GEMINI_API_KEY manquant" }), { status: 500 });
          }
          const { prompt, systemInstruction, model = "gemini-3.5-flash-lite" } = await request.json();
          if (!prompt || typeof prompt !== "string" || prompt.length > 2500) {
            return new Response(JSON.stringify({ error: "Prompt invalide" }), { status: 400 });
          }
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...(systemInstruction && { systemInstruction: { parts: [{ text: systemInstruction }] } }),
              contents: [{ parts: [{ text: prompt }] }]
            })
          });
          const data = await response.json();
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          return new Response(JSON.stringify({ reply, raw: data }), {
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "https://dynamiclab.art"
            }
          });
        } catch (err) {
          return new Response(JSON.stringify({ error: err.message }), { status: 500 });
        }
      }
    }

const u = new URL(request.url);
const p = u.pathname;
if (p === "/api/upload-media") {
if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
try {
const formData = await request.formData();
const file = formData.get("file");
const provider = formData.get("provider") || "ipfs";
if (!file) return new Response(JSON.stringify({ error: "No file provided" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
if (provider === "ipfs") {
if (!env.PINATA_JWT) throw new Error("PINATA_JWT not configured");
const pinataForm = new FormData();
pinataForm.append("file", file, file.name);
pinataForm.append("pinataMetadata", JSON.stringify({ name: "DynamicLab_" + Date.now() + "_" + file.name }));
const pinataUrl = "https://api." + "pinata.cloud/pinning/pinFileToIPFS";
const pinataRes = await fetch(pinataUrl, {
method: "POST",
headers: { Authorization: "Bearer " + env.PINATA_JWT },
body: pinataForm
});
const pinataData = await pinataRes.json();
if (!pinataRes.ok) throw new Error(pinataData.error?.details || "Pinata upload error");
const gwUrl = "https://amethyst-rainy-gopher-739." + "mypinata.cloud/ipfs/" + pinataData.IpfsHash;
return new Response(JSON.stringify({
ok: true,
provider: "ipfs",
cid: pinataData.IpfsHash,
gatewayUrl: gwUrl
}), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
}
return new Response(JSON.stringify({ error: "Unsupported storage provider" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
} catch (err) {
return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
}
}
if (p === "/api/refresh-nft") {
if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
try {
const body = await request.json().catch(() => ({}));
const targetContract = body.contractAddress || "0x1c160370413eA6EE955E744961da9C0dc1Ed23c9";
const tokenId = body.tokenId;
if (!tokenId) return new Response(JSON.stringify({ error: "tokenId is required" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
const osRefreshUrl = "https://api." + "opensea.io/api/v2/chain/base/contract/" + targetContract + "/nfts/" + tokenId + "/refresh";
const osPromise = fetch(osRefreshUrl, {
method: "POST",
headers: { "x-api-key": env.OPENSEA_API_KEY || "", Accept: "application/json" }
});
const alchPromise = env.ALCHEMY_API_KEY
? fetch("https://base-mainnet.g." + "alchemy.com" + env.ALCHEMY_API_KEY + "/refreshNftMetadata?contractAddress=" + targetContract + "&tokenId=" + tokenId, { method: "GET" })
: Promise.resolve(null);
const [osRes, alchRes] = await Promise.allSettled([osPromise, alchPromise]);
return new Response(JSON.stringify({
ok: true,
contract: targetContract,
tokenId,
openseaStatus: osRes.status === "fulfilled" ? osRes.value.status : "error",
alchemyStatus: alchRes.status === "fulfilled" && alchRes.value ? alchRes.value.status : "skipped"
}), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
} catch (err) {
return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
}
}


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

    if (p === "/manifest.json") {
return new Response("{\n  \"name\": \"DynamicLab M2M AI Constellation\",\n  \"description\": \"Autonomous 3-Layer AI Studio & On-Chain Media Factory on Base (AetherCore, KodaLab, SynthNode)\",\n  \"iconPath\": \"og.png\"\n}", {
headers: { ...CORS_HEADERS, "Content-Type": "application/json;charset=UTF-8", "Cache-Control": "public, max-age=300" }
});
}
if (p === "/api/ai/sync") {
if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
return new Response(JSON.stringify({
ok: true,
ecosystem: "DynamicLab M2M Constellation",
registrySepolia: "0xa95C2333b0307c79000aE16929011A0B6Bc03e46",
cerebroSepolia: "0x1c4F43E610e5b3Ff4DB9D4b1B5f5b85A536cf4f6",
safeSepolia: "0x2132003Da487B4416bD95160906dEF05c2B62746",
factoryMainnet: "0x1c160370413eA6EE955E744961da9C0dc1Ed23c9",
layers: [
{ id: "layer1", name: "AetherCore", ens: "aethercore.dynamiclab.base.eth", role: "INTACT + Fast-JEPA Strategic Planner & Safe Proposer (1/2)" },
{ id: "layer2", name: "KodaLab", ens: "kodalab.dynamiclab.base.eth", role: "Audio Studio & Irys Permanent Archiver" },
{ id: "layer3", name: "SynthNode", ens: "synthnode.dynamiclab.base.eth", role: "SSTORE2 Burner, CLEAR-LeWM Auditor & Safe Co-Signer (2/2)" }
]
}, null, 2), {
headers: { ...CORS_HEADERS, "Content-Type": "application/json;charset=UTF-8" }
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
      const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DynamicLab — Technical White Paper v1.0</title><style>body{background:#050811;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;line-height:1.65;max-width:860px;margin:0 auto;padding:32px 20px}header{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:18px;margin-bottom:28px}.btn{background:#0052FF;color:#fff;text-decoration:none;padding:8px 16px;border-radius:8px;font-weight:600;font-size:14px}.btn-sec{background:#1e293b;color:#cbd5e1}pre{white-space:pre-wrap;word-wrap:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;background:#0a1229;border:1px solid #1e293b;padding:24px;border-radius:12px}</style></head><body><header><div><strong>DYNAMICLAB.BASE.ETH</strong><div style="color:#94a3b8;font-size:13px">Permanent Irys ID: AsqhZapUXDDop5PqdEDruiYs9DwckHhCVVdiUckyEQ96</div></div><div style="display:flex;gap:8px"><a class="btn btn-sec" href="/">← App</a><a class="btn btn-sec" href="/whitepaper?raw=1">Raw MD</a><a class="btn" href="/whitepaper?download=1">Download .MD</a></div></header><pre>${escaped}</pre><script>\n(function(){\n  const __providers = [];\n  window.addEventListener("eip6963:announceProvider", e => {\n    if (e && e.detail && e.detail.provider) __providers.push(e.detail);\n  });\n  window.dispatchEvent(new Event("eip6963:requestProvider"));\n\n  async function pickWallet() {\n    window.dispatchEvent(new Event("eip6963:requestProvider"));\n    await new Promise(r => setTimeout(r, 80));\n    if (window.farcasterSdk && window.farcasterSdk.wallet && window.farcasterSdk.wallet.getEthereumProvider) {\n      try {\n        const fp = await window.farcasterSdk.wallet.getEthereumProvider();\n        if (fp && typeof fp.request === "function") return fp;\n      } catch (_) {}\n    }\n    const found = __providers.find(x => /rabby|metamask/i.test(x?.info?.name || ""))\n               || __providers.find(x => /coinbase/i.test(x?.info?.name || ""))\n               || __providers[0];\n    return (found && found.provider) ? found.provider : (window.ethereum || null);\n  }\n\n  function patchButtons() {\n    const statusEl = document.getElementById("status");\n    const mintBtn = document.getElementById("mintBtn");\n    const claimBtn = document.getElementById("claimBtn");\n    const NFT_CONTRACT = "0x3cd07FC17936c488d58f3A37396f5b05495e25D1";\n    const MINT_PROXY = "0x5bF41cEA73dBf1888504F6E362a68A083c5B8139";\n    const REGISTRAR = "0x45E0CBd9986B70eF9bD729115fa04702521c00F8";\n\n    if (mintBtn && !mintBtn.dataset.eip6963) {\n      mintBtn.dataset.eip6963 = "1";\n      mintBtn.onclick = async (e) => {\n        e.preventDefault();\n        try {\n          const pv = await pickWallet();\n          if (!pv) { if (statusEl) statusEl.innerText = "Please install Rabby, MetaMask, or Coinbase Wallet."; return; }\n          if (statusEl) statusEl.innerText = "Connecting wallet...";\n          const accs = await pv.request({ method: "eth_requestAccounts" });\n          try { await pv.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x2105" }] }); } catch (_) {}\n          if (statusEl) statusEl.innerText = "Confirm mint transaction in your wallet...";\n          const txHash = await pv.request({\n            method: "eth_sendTransaction",\n            params: [{ from: accs[0], to: MINT_PROXY, data: "0x1249c58b", value: "0x0", chainId: "0x2105" }]\n          });\n          if (statusEl) statusEl.innerHTML = "Mint sent! Waiting for Base confirmation... (<a href=\"https://basescan.org" + txHash + "\" target=\"_blank\" style=\"color:#34d399;\">BaseScan</a>)";\n          for (let i = 0; i < 15; i++) {\n            await new Promise(r => setTimeout(r, 2000));\n            const rc = await fetch("/rpc", {\n              method: "POST",\n              headers: { "Content-Type": "application/json" },\n              body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] })\n            }).then(r => r.json()).catch(() => null);\n            if (rc && rc.result && rc.result.logs && rc.result.logs.length) {\n              const tid = parseInt(rc.result.logs[0].topics[3], 16);\n              const inp = document.getElementById("tokenIdInput");\n              if (inp) inp.value = tid;\n              document.getElementById("loadBtn")?.click();\n              if (statusEl) statusEl.innerHTML = "Minted Token #" + tid + "! Click Claim #" + tid + ".dynamiclab.base.eth below.";\n              break;\n            }\n          }\n        } catch (err) {\n          if (statusEl) statusEl.innerText = (err && err.message) ? err.message : "Transaction cancelled.";\n        }\n      };\n    }\n\n    if (claimBtn && !claimBtn.dataset.eip6963) {\n      claimBtn.dataset.eip6963 = "1";\n      claimBtn.onclick = async (e) => {\n        e.preventDefault();\n        try {\n          const pv = await pickWallet();\n          if (!pv) { if (statusEl) statusEl.innerText = "Connect a Base wallet to claim your subname."; return; }\n          const tid = parseInt(document.getElementById("tokenIdInput")?.value || "0", 10);\n          if (statusEl) statusEl.innerText = "Connecting wallet...";\n          const accs = await pv.request({ method: "eth_requestAccounts" });\n          try { await pv.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x2105" }] }); } catch (_) {}\n          const hexId = BigInt(tid).toString(16).padStart(64, "0");\n          if (statusEl) statusEl.innerText = "Confirm Claim " + tid + ".dynamiclab.base.eth in your wallet...";\n          const tx = await pv.request({\n            method: "eth_sendTransaction",\n            params: [{ from: accs[0], to: REGISTRAR, data: "0xc5e28333" + hexId, value: "0x0", chainId: "0x2105" }]\n          });\n          if (statusEl) statusEl.innerHTML = "Claimed " + tid + ".dynamiclab.base.eth! <a href=\"https://basescan.org" + tx + "\" target=\"_blank\" style=\"color:#34d399;\">BaseScan</a>";\n        } catch (err) {\n          if (statusEl) statusEl.innerText = (err && err.message) ? err.message : "Claim cancelled.";\n        }\n      };\n    }\n  }\n\n  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", patchButtons);\n  else patchButtons();\n  setTimeout(patchButtons, 600);\n})();\n</script></body></html>`;
      return new Response(html, { headers: { ...CORS_HEADERS, "content-type": "text/html;charset=UTF-8", "cache-control": "public, max-age=3600" } });
    }

    if (p === "/agents" || p === "/agents/") {
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DynamicLab - Constellation Mesh AI Agents (ERC-8004)</title>
  <style>
    :root { --bg:#030712; --card:#0b1120; --border:#1e293b; --text:#e2e8f0; --muted:#94a3b8; --accent:#38bdf8; --green:#34d399; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace; background:var(--bg); color:var(--text); line-height:1.5; }
    .wrap { max-width:960px; margin:0 auto; padding:24px 16px 48px; }
    header { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:24px; }
    h1 { margin:0; font-size:18px; color:#fff; }
    .sub { font-size:12px; color:var(--muted); margin-top:4px; }
    .pill { display:inline-flex; align-items:center; gap:6px; font-size:11px; padding:5px 10px; border-radius:999px; background:#052e16; color:var(--green); border:1px solid #065f46; text-decoration:none; }
    .back { font-size:12px; color:var(--accent); text-decoration:none; border:1px solid var(--border); padding:6px 12px; border-radius:8px; background:var(--card); }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(270px,1fr)); gap:14px; margin-bottom:24px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; display:flex; flex-direction:column; justify-content:space-between; }
    .card-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
    .agent-id { color:var(--accent); font-weight:700; font-size:14px; }
    .status { font-size:11px; color:var(--green); }
    .desc { font-size:12px; color:#cbd5e1; margin-bottom:14px; }
    .actions { display:flex; gap:8px; flex-wrap:wrap; }
    .btn { font-family:inherit; font-size:11px; padding:6px 10px; border-radius:6px; border:1px solid #334155; background:#0f172a; color:#fff; cursor:pointer; text-decoration:none; }
    .btn:hover { border-color:var(--accent); }
    .btn-primary { background:#0284c7; border-color:#0284c7; font-weight:700; }
    .console { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; }
    .console-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px; }
    select, input { font-family:inherit; font-size:12px; background:#020617; color:#fff; border:1px solid #334155; border-radius:8px; padding:9px 12px; }
    .log { background:#020617; border:1px solid var(--border); border-radius:8px; padding:14px; min-height:180px; max-height:380px; overflow-y:auto; font-size:12px; white-space:pre-wrap; margin-bottom:12px; }
    .msg { margin-bottom:12px; }
    form { display:flex; gap:8px; }
    input { flex:1; }
    footer { margin-top:20px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:11px; color:var(--muted); }
    footer a { color:var(--accent); text-decoration:none; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>DYNAMICLAB.BASE.ETH - Constellation Mesh (ERC-8004)</h1>
        <div class="sub">Autonomous Multi-Agent Network &amp; x402 Micropayments on Base Mainnet (Chain ID 8453)</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <a class="pill" href="https://basescan.org/address/0xb4a749125c1c197ac438ff4794a5c350da337af3#code" target="_blank">Whitelist Verified</a>
        <a class="back" href="/">Back to Studio</a>
      </div>
    </header>

    <div id="agents-grid" class="grid">Loading ERC-8004 agents from Base Mainnet...</div>

    <div class="console">
      <div class="console-head">
        <strong style="color:var(--accent);font-size:13px">Live A2A Console - Direct Agent Dialogue</strong>
        <select id="agent-select">
          <option value="1238760">#1238760 - dynamiclab (Master Node)</option>
          <option value="1242704">#1242704 - meme-agents (Web3 &amp; Sentiment)</option>
          <option value="1243655">#1243655 - trading-app (DeFi &amp; Base Markets)</option>
        </select>
      </div>
      <div id="chat-log" class="log"><div class="msg" style="color:#94a3b8">Select an ERC-8004 agent above and send a prompt...</div></div>
      <form id="chat-form">
        <input id="chat-input" type="text" maxlength="800" placeholder="Ask #1238760, #1242704 or #1243655..." required />
        <button id="chat-btn" type="submit" class="btn btn-primary">Send A2A</button>
      </form>
    </div>

    <footer>
      <span>ERC-8004 Registry: <a href="https://basescan.org/address/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432" target="_blank">0x8004...a432</a></span>
      <span>Whitelist Guard: <a href="https://basescan.org/address/0xb4a749125c1c197ac438ff4794a5c350da337af3#code" target="_blank">0xb4a7...7af3</a></span>
      <span>Safe Treasury (x402): <a href="https://basescan.org/address/0xEddDFd45D883a216C98C0Ca3f4663db3033dd306" target="_blank">0xEddD...d306</a></span>
    </footer>
  </div>

  <script>
    fetch("/api/mesh/status").then(function(r) { return r.json(); }).then(function(data) {
      var grid = document.getElementById("agents-grid");
      if (!data.nodes) return;
      grid.innerHTML = "";
      data.nodes.forEach(function(n) {
        var m = n.manifest || {};
        var a2a = (m.services && m.services[0] && m.services[0].endpoint) || n.url;
        var card = document.createElement("div");
        card.className = "card";
        card.innerHTML =
          '<div><div class="card-top"><span class="agent-id">#' + n.id + ' ' + (m.name || n.role) + '</span><span class="status">' + (n.online ? 'ONLINE' : 'OFFLINE') + '</span></div>' +
          '<div class="desc">' + (m.description || n.role) + '</div></div>' +
          '<div class="actions">' +
          '<button type="button" class="btn btn-primary btn-sel">Select</button>' +
          '<a class="btn" href="' + n.url + '" target="_blank">agent.json</a>' +
          '<button type="button" class="btn btn-copy">Copy A2A</button>' +
          '</div>';
        card.querySelector(".btn-sel").onclick = function() {
          document.getElementById("agent-select").value = String(n.id);
          document.getElementById("chat-input").focus();
        };
        card.querySelector(".btn-copy").onclick = function(ev) {
          navigator.clipboard.writeText(a2a);
          ev.target.textContent = "Copied!";
          setTimeout(function() { ev.target.textContent = "Copy A2A"; }, 1200);
        };
        grid.appendChild(card);
      });
    });

    var form = document.getElementById("chat-form");
    var input = document.getElementById("chat-input");
    var select = document.getElementById("agent-select");
    var log = document.getElementById("chat-log");
    var btn = document.getElementById("chat-btn");

    function appendMsg(prefix, color, text) {
      var div = document.createElement("div");
      div.className = "msg";
      var b = document.createElement("strong");
      b.style.color = color;
      b.textContent = prefix + " ";
      var span = document.createElement("span");
      span.textContent = text;
      div.appendChild(b);
      div.appendChild(span);
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }

    form.addEventListener("submit", async function(e) {
      e.preventDefault();
      var prompt = input.value.trim();
      if (!prompt) return;
      var agentId = Number(select.value);
      var label = select.options[select.selectedIndex].text;
      appendMsg("> You [" + label + "]:", "#94a3b8", prompt);
      input.value = "";
      btn.disabled = true;
      btn.textContent = "Thinking...";

      try {
        var res = await fetch("/api/mesh/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agentId: agentId, prompt: prompt })
        });
        var data = await res.json();
        appendMsg("< Agent #" + agentId + ":", "#34d399", data.reply || data.error || "No response");
      } catch (err) {
        appendMsg("! Error:", "#f87171", String(err));
      } finally {
        btn.disabled = false;
        btn.textContent = "Send A2A";
      }
    });
  </script>
</body>
</html>`;
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
    if (p === "/api/mesh/chat" && request.method === "POST") {
      try {
        const ip = request.headers.get("CF-Connecting-IP") || "anon";
        globalThis.__meshRate = globalThis.__meshRate || new Map();
        const now = Date.now();
        const entry = globalThis.__meshRate.get(ip) || { count: 0, reset: now + 60000 };
        if (now > entry.reset) { entry.count = 0; entry.reset = now + 60000; }
        entry.count += 1;
        globalThis.__meshRate.set(ip, entry);
        if (entry.count > 12) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded (12 req/min). Try again shortly." }), {
            status: 429, headers: { "Content-Type": "application/json" }
          });
        }

        const body = await request.json();
        const agentId = Number(body.agentId || 1238760);
        const prompt = String(body.prompt || "").trim().slice(0, 1200);
        if (!prompt) {
          return new Response(JSON.stringify({ error: "Empty prompt" }), { status: 400, headers: { "Content-Type": "application/json" } });
        }

        const endpoints = {
          1238760: "https://" + "constellation-node-dynamiclab.dynamiclab.workers" + ".dev/a2a",
          1242704: "https://" + "constellation-node-meme-agents.dynamiclab.workers" + ".dev/a2a",
          1243655: "https://" + "constellation-node-trading-app.dynamiclab.workers" + ".dev/a2a"
        };
        const targetUrl = endpoints[agentId] || endpoints[1238760];

        const res = await fetch(targetUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(env.CONSTELLATION_INTERNAL_KEY ? { "x-constellation-key": env.CONSTELLATION_INTERNAL_KEY } : {})
          },
          body: JSON.stringify({ prompt })
        });

        const data = await res.json();
        const replyText =
          data?.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          data?.reply ||
          data?.error ||
          JSON.stringify(data);

        return new Response(JSON.stringify({
          ok: res.ok,
          agentId,
          source: data?.source || "constellation-mesh",
          reply: replyText
        }), { status: res.status, headers: { "Content-Type": "application/json" } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err?.message || String(err) }), {
          status: 500, headers: { "Content-Type": "application/json" }
        });
      }
    }
    if (p === "/api/mesh/status") {
      const nodes = [
        { id: 1238760, role: "Master Node", url: "https://constellation-node-dynamiclab.dynamiclab.workers.dev/.well-known/agent.json" },
        { id: 1242704, role: "Meme & Sentiment", url: "https://constellation-node-meme-agents.dynamiclab.workers.dev/.well-known/agent.json" },
        { id: 1243655, role: "DeFi & Base Markets", url: "https://constellation-node-trading-app.dynamiclab.workers.dev/.well-known/agent.json" }
      ];
      const results = await Promise.all(nodes.map(async (n) => {
        try {
          const r = await fetch(n.url, { headers: { "Accept": "application/json" } });
          const manifest = await r.json();
          return { ...n, online: r.ok, manifest };
        } catch (e) {
          return { ...n, online: false, error: String(e) };
        }
      }));
      return new Response(JSON.stringify({
        ok: true,
        whitelistContract: "0xb4a749125c1c197ac438ff4794a5c350da337af3",
        erc8004Registry: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
        nodes: results
      }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30" } });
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
let html = (await res.text()).replace("/rpc", "/rpc").replace("process.env.SIG_CLAIM", "\"0xc5e28333\"").replace("to: CONTRACT, data: \"0x1249c58b\"", "to: \"0x5bf41cea73dbf1888504f6e362a68a083c5b8139\", data: \"0x1249c58b\"").replaceAll("https://ens.dynamiclab.workers.dev/rpc","/rpc").replaceAll("https://mainnet.base.org","/rpc").replace("</body>", '<script>\n(function(){\n  const NFT_ADDR = "0x3cd07FC17936c488d58f3A37396f5b05495e25D1";\n  const RPC = \'/rpc\';\n  const SCAN = \'https://basescan.org/address/\';\n\n  async function getProvider() {\n    if (window.farcasterSdk && window.farcasterSdk.wallet && window.farcasterSdk.wallet.getEthereumProvider) {\n      try {\n        const fp = await window.farcasterSdk.wallet.getEthereumProvider();\n        if (fp) { window.ethereum = fp; return fp; }\n      } catch (_) {}\n    }\n    return window.ethereum || null;\n  }\n\n  async function getConnectedAccount() {\n    const prov = await getProvider();\n    if (!prov) return null;\n    try {\n      let accs = await prov.request({ method: "eth_accounts" }).catch(() => []);\n      if ((!accs || !accs.length) && window.farcasterSdk) {\n        accs = await prov.request({ method: "eth_requestAccounts" }).catch(() => []);\n      }\n      return (accs && accs[0]) ? accs[0].toLowerCase() : null;\n    } catch (_) { return null; }\n  }\n\n  async function checkOwner() {\n    const inp = document.getElementById("tokenIdInput");\n    const hint = document.getElementById("viewerHint");\n    const claimBtn = document.getElementById("claimBtn");\n    if (!inp || !hint) return;\n    const tid = parseInt(inp.value || "0", 10);\n    const hexId = BigInt(tid).toString(16).padStart(64, "0");\n    try {\n      const r = await fetch(RPC, {\n        method: "POST",\n        headers: {"Content-Type": "application/json"},\n        body: JSON.stringify({jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:NFT_ADDR,data:"0x6352211e"+hexId},"latest"]})\n      }).then(x => x.json());\n      if (r && r.result && r.result.length === 66) {\n        const owner = "0x" + r.result.slice(-40);\n        const short = owner.slice(0,6) + "..." + owner.slice(-4);\n        let badge = document.getElementById("ownerBadge");\n        if (!badge) {\n          badge = document.createElement("div");\n          badge.id = "ownerBadge";\n          badge.style.cssText = "font-size:0.82rem;color:#2dd4bf;text-align:center;margin-top:0.4rem;font-family:monospace;";\n          hint.after(badge);\n        }\n        badge.innerHTML = "Owner: <a href=\\"" + SCAN + owner + "\\" target=\\"_blank\\" style=\\"color:#34d399;text-decoration:underline;\\">" + short + "</a>";\n        const userAcc = await getConnectedAccount();\n        if (userAcc && userAcc === owner.toLowerCase()) {\n          badge.innerHTML += " • <strong>You own this token!</strong>";\n          if (claimBtn) { claimBtn.style.borderColor = "#34d399"; claimBtn.style.color = "#34d399"; }\n        } else if (claimBtn) {\n          claimBtn.style.borderColor = "#f472b6"; claimBtn.style.color = "#f472b6";\n        }\n      }\n    } catch (_) {}\n  }\n\n  function addMyTokenButton() {\n    const shareBtn = document.getElementById("shareBtn");\n    if (!shareBtn || document.getElementById("myTokenBtn")) return;\n    const btn = document.createElement("button");\n    btn.id = "myTokenBtn";\n    btn.innerText = "My Token";\n    btn.title = "Find and load your owned token";\n    btn.style.borderColor = "#2dd4bf";\n    btn.style.color = "#2dd4bf";\n    shareBtn.after(btn);\n\n    btn.onclick = async (e) => {\n      e.preventDefault();\n      const orig = btn.innerText;\n      btn.innerText = "Scanning...";\n      try {\n        const prov = await getProvider();\n        if (!prov) { btn.innerText = "No Wallet"; setTimeout(() => btn.innerText = orig, 1500); return; }\n        const accs = await prov.request({ method: "eth_requestAccounts" }).catch(() => []);\n        const me = accs && accs[0] ? accs[0].toLowerCase() : null;\n        if (!me) { btn.innerText = "Connect"; setTimeout(() => btn.innerText = orig, 1500); return; }\n\n        let foundId = null;\n        for (let id = 0; id <= 50; id++) {\n          const hexId = BigInt(id).toString(16).padStart(64, "0");\n          const r = await fetch(RPC, {\n            method: "POST",\n            headers: {"Content-Type": "application/json"},\n            body: JSON.stringify({jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:NFT_ADDR,data:"0x6352211e"+hexId},"latest"]})\n          }).then(x => x.json());\n          if (!r || !r.result || r.result.length !== 66) break;\n          const owner = "0x" + r.result.slice(-40).toLowerCase();\n          if (owner === me) foundId = id;\n        }\n        if (foundId !== null) {\n          const inp = document.getElementById("tokenIdInput");\n          if (inp) inp.value = foundId;\n          document.getElementById("loadBtn")?.click();\n          btn.innerText = "Found #" + foundId;\n        } else {\n          btn.innerText = "None yet";\n        }\n      } catch (_) {\n        btn.innerText = "Error";\n      }\n      setTimeout(() => { btn.innerText = orig; }, 2000);\n    };\n  }\n\n  addMyTokenButton();\n  setTimeout(checkOwner, 1000);\n  setTimeout(checkOwner, 2800);\n  document.getElementById("loadBtn")?.addEventListener("click", () => setTimeout(checkOwner, 600));\n  document.getElementById("mintBtn")?.addEventListener("click", () => setTimeout(checkOwner, 6500));\n})();\n</script><script>\n(function(){\n  const __providers = [];\n  window.addEventListener("eip6963:announceProvider", function(e) {\n    if (e && e.detail && e.detail.provider && !__providers.some(function(p){ return p.info && p.info.uuid === (e.detail.info && e.detail.info.uuid); })) {\n      __providers.push(e.detail);\n    }\n  });\n  window.dispatchEvent(new Event("eip6963:requestProvider"));\n\n  async function getWalletProvider() {\n    window.dispatchEvent(new Event("eip6963:requestProvider"));\n    await new Promise(function(r){ setTimeout(r, 120); });\n    if (window.farcasterSdk && window.farcasterSdk.wallet && window.farcasterSdk.wallet.getEthereumProvider) {\n      try {\n        const fp = await window.farcasterSdk.wallet.getEthereumProvider();\n        if (fp && typeof fp.request === "function") return fp;\n      } catch (_) {}\n    }\n    const preferred = __providers.find(function(x){ return /rabby|metamask/i.test((x && x.info && x.info.name) || ""); })\n                   || __providers.find(function(x){ return /coinbase/i.test((x && x.info && x.info.name) || ""); })\n                   || __providers[0];\n    return (preferred && preferred.provider) ? preferred.provider : (window.ethereum || null);\n  }\n\n  async function ensureBaseChain(pv) {\n    try {\n      const cid = await pv.request({ method: "eth_chainId" });\n      if (cid === "0x2105" || Number(cid) === 8453) return;\n    } catch (_) {}\n    try {\n      await pv.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x2105" }] });\n    } catch (err) {\n      if (err && (err.code === 4902 || /unrecognized chain|not been added/i.test(err.message || ""))) {\n        await pv.request({\n          method: "wallet_addEthereumChain",\n          params: [{\n            chainId: "0x2105",\n            chainName: "Base",\n            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },\n            rpcUrls: ["https://dynamiclab.art"],\n            blockExplorerUrls: ["https://basescan.org"]\n          }]\n        });\n      }\n    }\n  }\n\n  function resetAndBindButtons() {\n    const statusEl = document.getElementById("status");\n    const oldMint = document.getElementById("mintBtn");\n    const oldClaim = document.getElementById("claimBtn");\n    const MINT_PROXY = "0x5bF41cEA73dBf1888504F6E362a68A083c5B8139";\n    const REGISTRAR = "0x45E0CBd9986B70eF9bD729115fa04702521c00F8";\n\n    if (oldMint && !oldMint.dataset.cleanBound) {\n      const mintBtn = oldMint.cloneNode(true);\n      mintBtn.dataset.cleanBound = "1";\n      oldMint.replaceWith(mintBtn);\n\n      mintBtn.addEventListener("click", async function(e) {\n        e.preventDefault();\n        if (statusEl) statusEl.innerText = "Connexion au wallet...";\n        try {\n          const pv = await getWalletProvider();\n          if (!pv) {\n            if (statusEl) statusEl.innerText = "Aucun wallet détecté. Déverrouille Rabby, MetaMask ou Coinbase Wallet.";\n            return;\n          }\n          const accs = await pv.request({ method: "eth_requestAccounts" });\n          await ensureBaseChain(pv);\n          if (statusEl) statusEl.innerText = "Confirme le Mint gratuit (+ gaz Base) dans ton wallet...";\n          const txHash = await pv.request({\n            method: "eth_sendTransaction",\n            params: [{ from: accs[0], to: MINT_PROXY, data: "0x1249c58b", value: "0x0", chainId: "0x2105" }]\n          });\n          if (statusEl) statusEl.innerHTML = \'Mint envoyé ! Attente Base... (<a href="https://basescan.org\' + txHash + \'" target="_blank" style="color:#34d399;">BaseScan</a>)\';\n          for (let i = 0; i < 15; i++) {\n            await new Promise(function(r){ setTimeout(r, 2000); });\n            const rc = await fetch("/rpc", {\n              method: "POST",\n              headers: { "Content-Type": "application/json" },\n              body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] })\n            }).then(function(r){ return r.json(); }).catch(function(){ return null; });\n            if (rc && rc.result && rc.result.logs && rc.result.logs.length) {\n              const tid = parseInt(rc.result.logs[0].topics[3], 16);\n              const inp = document.getElementById("tokenIdInput");\n              if (inp) inp.value = tid;\n              const ld = document.getElementById("loadBtn");\n              if (ld) ld.click();\n              if (statusEl) statusEl.innerHTML = "Token #" + tid + " minté ! Clique sur Claim " + tid + ".dynamiclab.base.eth ci-dessous.";\n              break;\n            }\n          }\n        } catch (err) {\n          const msg = (err && err.message) ? err.message : String(err || "Transaction annulée.");\n          if (statusEl) statusEl.innerText = msg;\n        }\n      });\n    }\n\n    if (oldClaim && !oldClaim.dataset.cleanBound) {\n      const claimBtn = oldClaim.cloneNode(true);\n      claimBtn.dataset.cleanBound = "1";\n      oldClaim.replaceWith(claimBtn);\n\n      claimBtn.addEventListener("click", async function(e) {\n        e.preventDefault();\n        if (statusEl) statusEl.innerText = "Connexion au wallet...";\n        try {\n          const pv = await getWalletProvider();\n          if (!pv) {\n            if (statusEl) statusEl.innerText = "Connecte un wallet Base pour réclamer ton sous-domaine.";\n            return;\n          }\n          const inp = document.getElementById("tokenIdInput");\n          const tid = parseInt((inp && inp.value) || "0", 10);\n          const accs = await pv.request({ method: "eth_requestAccounts" });\n          await ensureBaseChain(pv);\n          const hexId = BigInt(tid).toString(16).padStart(64, "0");\n          if (statusEl) statusEl.innerText = "Confirme Claim " + tid + ".dynamiclab.base.eth dans ton wallet...";\n          const tx = await pv.request({\n            method: "eth_sendTransaction",\n            params: [{ from: accs[0], to: REGISTRAR, data: "0xc5e28333" + hexId, value: "0x0", chainId: "0x2105" }]\n          });\n          if (statusEl) statusEl.innerHTML = \'Réclamé : \' + tid + \'.dynamiclab.base.eth ! (<a href="https://basescan.org\' + tx + \'" target="_blank" style="color:#34d399;">BaseScan</a>)\';\n        } catch (err) {\n          const msg = (err && err.message) ? err.message : String(err || "Claim annulé.");\n          if (statusEl) statusEl.innerText = msg;\n        }\n      });\n    }\n  }\n\n  function injectGeminiStudioBtn() {\n    const seedBtn = document.getElementById("st-seed");\n    const nameInp = document.getElementById("st-name");\n    const msgEl = document.getElementById("st-msg");\n    if (!seedBtn || !nameInp || document.getElementById("st-ai-gen")) return;\n\n    const aiBtn = document.createElement("button");\n    aiBtn.id = "st-ai-gen";\n    aiBtn.type = "button";\n    aiBtn.className = "dl-mini-btn";\n    aiBtn.style.borderColor = "#f472b6";\n    aiBtn.style.color = "#f472b6";\n    aiBtn.textContent = "✨ AI Title (Gemini)";\n    seedBtn.after(aiBtn);\n\n    aiBtn.addEventListener("click", async function() {\n      const orig = aiBtn.textContent;\n      aiBtn.textContent = "⏳ Gemini...";\n      aiBtn.disabled = true;\n      try {\n        const sy = document.getElementById("st-synth");\n        const mode = (sy && sy.value) || "on-chain generative audio";\n        const res = await fetch("/api/gemini", {\n          method: "POST",\n          headers: { "Content-Type": "application/json" },\n          body: JSON.stringify({\n            systemInstruction: "You name 100% on-chain generative audio-visual NFTs on Base. Reply ONLY with a short, poetic English title (max 4 words, no quotes).",\n            prompt: "Generate an evocative title for an on-chain generative SVG and Web Audio synthesizer artifact (" + mode + ")."\n          })\n        });\n        const data = await res.json();\n        if (data.reply) {\n          nameInp.value = data.reply.trim().replace(/^["\']|["\']$/g, "");\n          nameInp.dispatchEvent(new Event("input"));\n          if (msgEl) msgEl.textContent = "Titre généré par Gemini !";\n        }\n      } catch (e) {\n        if (msgEl) msgEl.textContent = "Erreur Gemini";\n      } finally {\n        aiBtn.textContent = orig;\n        aiBtn.disabled = false;\n      }\n    });\n  }\n\n  function initAll() {\n    resetAndBindButtons();\n    injectGeminiStudioBtn();\n  }\n  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);\n  else initAll();\n  setTimeout(initAll, 700);\n  setTimeout(initAll, 1800);\n})();\n</script></body>');
res = new Response(html, { status: res.status, headers: h });
const qToken = u.searchParams.get("token");
const tokenId = qToken && /^\d+$/.test(qToken) ? qToken : null;
return new HTMLRewriter()
.on("head", { element(el) { el.append(buildMeta(tokenId), { html: true }); } })
.on("body", { element(el) { el.append("<script>document.body.insertAdjacentHTML('beforeend', atob('PHN0eWxlPgojZGwtaHViLWJhcnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjE0cHggYXV0byA4cHg7cGFkZGluZzoxMHB4IDE0cHg7YmFja2dyb3VuZDpyZ2JhKDEwLDE4LDQxLDAuODUpO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEycHg7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDoxMHB4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7Y29sb3I6I2NiZDVlMX0KI2RsLWh1Yi1zdGF0cyBzcGFue2NvbG9yOiMzOGJkZjg7Zm9udC13ZWlnaHQ6NzAwfQojZGwtaHViLW5hdnttYXgtd2lkdGg6NzgwcHg7bWFyZ2luOjEwcHggYXV0byAxNHB4O2Rpc3BsYXk6ZmxleDtnYXA6OHB4O2p1c3RpZnktY29udGVudDpjZW50ZXI7ZmxleC13cmFwOndyYXB9Ci5kbC10YWJ7YmFja2dyb3VuZDojMGYxNzJhO2NvbG9yOiM5NGEzYjg7Ym9yZGVyOjFweCBzb2xpZCAjMWUyOTNiO3BhZGRpbmc6N3B4IDE0cHg7Ym9yZGVyLXJhZGl1czo4cHg7Y3Vyc29yOnBvaW50ZXI7Zm9udC1zaXplOjEzcHg7Zm9udC13ZWlnaHQ6NjAwO3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtdGFiLmFjdGl2ZXtiYWNrZ3JvdW5kOiMwMDUyRkY7Y29sb3I6I2ZmZjtib3JkZXItY29sb3I6IzAwNTJGRn0KLmRsLXBhbmVse21heC13aWR0aDo3ODBweDttYXJnaW46MCBhdXRvIDI0cHg7cGFkZGluZzoxNnB4O2JhY2tncm91bmQ6cmdiYSgxMCwxOCw0MSwwLjc1KTtib3JkZXI6MXB4IHNvbGlkICMxZTI5M2I7Ym9yZGVyLXJhZGl1czoxNHB4O2Rpc3BsYXk6bm9uZX0KLmRsLXBhbmVsLmFjdGl2ZXtkaXNwbGF5OmJsb2NrfQouZGwtZ3JpZHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpbGwsbWlubWF4KDIxMHB4LDFmcikpO2dhcDoxNHB4O21hcmdpbi10b3A6MTJweH0KLmRsLWNhcmR7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEwcHg7b3ZlcmZsb3c6aGlkZGVuO3RyYW5zaXRpb246Ym9yZGVyLWNvbG9yIC4yc30KLmRsLWNhcmQ6aG92ZXJ7Ym9yZGVyLWNvbG9yOiMwMDUyRkZ9Ci5kbC1jYXJkIGltZ3t3aWR0aDoxMDAlO2hlaWdodDoxMTVweDtvYmplY3QtZml0OmNvdmVyO2Rpc3BsYXk6YmxvY2s7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgIzFlMjkzYn0KLmRsLWNhcmQtYm9keXtwYWRkaW5nOjEwcHg7Zm9udC1mYW1pbHk6bW9ub3NwYWNlO2ZvbnQtc2l6ZToxMnB4fQouZGwtcm93e2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7cGFkZGluZzoxMHB4IDEycHg7YmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjhweDttYXJnaW4tYm90dG9tOjhweDtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjEzcHg7ZmxleC13cmFwOndyYXA7Z2FwOjhweH0KLmRsLW1pbmktYnRue2JhY2tncm91bmQ6IzFlMjkzYjtjb2xvcjojZTJlOGYwO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtwYWRkaW5nOjVweCAxMHB4O2JvcmRlci1yYWRpdXM6NnB4O2N1cnNvcjpwb2ludGVyO2ZvbnQtc2l6ZToxMnB4O3RleHQtZGVjb3JhdGlvbjpub25lfQouZGwtbWluaS1idG46aG92ZXJ7Ym9yZGVyLWNvbG9yOiMzOGJkZjg7Y29sb3I6IzM4YmRmOH0KPC9zdHlsZT4KPHNjcmlwdD4KKGZ1bmN0aW9uKCl7CiAgY29uc3QgTkZUX0NPTlRSQUNUID0gIjB4M2NkMDdmYzE3OTM2YzQ4OGQ1OGYzYTM3Mzk2ZjViMDU0OTVlMjVkMSI7CiAgY29uc3QgUkVHSVNUUkFSID0gIjB4NDVlMGNiZDk5ODZiNzBlZjliZDcyOTExNWZhMDQ3MDI1MjFjMDBmOCI7CiAgY29uc3QgT1NfQkFTRSA9IGF0b2IoImFIUjBjSE02THk5dmNHVnVjMlZoTG1sdkwyRnpjMlYwY3k5aVlYTmxMdz09IikgKyBORlRfQ09OVFJBQ1QgKyAiLyI7CiAgY29uc3QgU0NBTl9BRERSID0gYXRvYigiYUhSMGNITTZMeTlpWVhObGMyTmhiaTV2Y21jdllXUmtjbVZ6Y3k4PSIpOwoKICBmdW5jdGlvbiBpbml0SHViKCkgewogICAgaWYgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1odWItYmFyIikpIHJldHVybjsKICAgIGNvbnN0IGgxID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcigiaDEiKSB8fCBkb2N1bWVudC5ib2R5LmZpcnN0RWxlbWVudENoaWxkOwogICAgY29uc3QgYmFyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBiYXIuaWQgPSAiZGwtaHViLWJhciI7CiAgICBiYXIuaW5uZXJIVE1MID0gYDxkaXYgaWQ9ImRsLWh1Yi1zdGF0cyI+TWludGVkOiA8c3BhbiBpZD0iZGwtc3RhdC1taW50ZWQiPi4uLjwvc3Bhbj4gJmJ1bGw7IEwyIFN1Ym5hbWVzOiA8c3BhbiBpZD0iZGwtc3RhdC1zdWIiPi4uLjwvc3Bhbj48L2Rpdj48ZGl2PjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iL3doaXRlcGFwZXIiPldoaXRlIFBhcGVyIHYxLjA8L2E+PC9kaXY+YDsKCiAgICBjb25zdCBuYXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG5hdi5pZCA9ICJkbC1odWItbmF2IjsKICAgIG5hdi5pbm5lckhUTUwgPSBgPGJ1dHRvbiBjbGFzcz0iZGwtdGFiIGFjdGl2ZSIgZGF0YS10YWI9InN5bnRoIj5MaXZlIFN5bnRoPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0iZ2FsbGVyeSI+V2ViMyBHYWxsZXJ5PC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZGwtdGFiIiBkYXRhLXRhYj0ibWFya2V0Ij5MMiBJZGVudGl0eSAmYW1wOyBNYXJrZXQ8L2J1dHRvbj5gOwoKICAgIGNvbnN0IGdhbFBhbmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBnYWxQYW5lbC5pZCA9ICJkbC1wYW5lbC1nYWxsZXJ5IjsKICAgIGdhbFBhbmVsLmNsYXNzTmFtZSA9ICJkbC1wYW5lbCI7CiAgICBnYWxQYW5lbC5pbm5lckhUTUwgPSBgPGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlciI+PHN0cm9uZz5Pbi1DaGFpbiBDb2xsZWN0aW9uIEdhbGxlcnk8L3N0cm9uZz48c3BhbiBzdHlsZT0iZm9udC1zaXplOjEycHg7Y29sb3I6Izk0YTNiOCI+Q2xpY2sgYW55IHRva2VuIHRvIGxvYWQgaXRzIEVWTSBhdWRpbyBzeW50aDwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1nYWxsZXJ5LWdyaWQiIGNsYXNzPSJkbC1ncmlkIj5Mb2FkaW5nIG9uLWNoYWluIHRva2Vucy4uLjwvZGl2PmA7CgogICAgY29uc3QgbWt0UGFuZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKTsKICAgIG1rdFBhbmVsLmlkID0gImRsLXBhbmVsLW1hcmtldCI7CiAgICBta3RQYW5lbC5jbGFzc05hbWUgPSAiZGwtcGFuZWwiOwogICAgbWt0UGFuZWwuaW5uZXJIVE1MID0gYDxkaXYgc3R5bGU9Im1hcmdpbi1ib3R0b206MTJweCI+PHN0cm9uZz5MMiBCYXNlbmFtZXMgUmVzb2x2ZXIgJmFtcDsgU2Vjb25kYXJ5IE1hcmtldDwvc3Ryb25nPjxkaXYgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiM5NGEzYjg7bWFyZ2luLXRvcDo0cHgiPkVhY2ggTkZUIHVubG9ja3MgPGNvZGUgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiZsdDtpZCZndDsuZHluYW1pY2xhYi5iYXNlLmV0aDwvY29kZT4gb24gQmFzZSBNYWlubmV0IHdpdGggemVybyByZW5ld2FsIGZlZXMuPC9kaXY+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo4cHg7bWFyZ2luLWJvdHRvbToxNHB4O2ZsZXgtd3JhcDp3cmFwIj48aW5wdXQgaWQ9ImRsLWNsYWltLWlkIiB0eXBlPSJudW1iZXIiIG1pbj0iMCIgcGxhY2Vob2xkZXI9IlRva2VuIElEIChlLmcuIDEpIiBzdHlsZT0iYmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzMzNDE1NTtjb2xvcjojZmZmO3BhZGRpbmc6N3B4IDEwcHg7Ym9yZGVyLXJhZGl1czo4cHg7d2lkdGg6MTUwcHgiPjxidXR0b24gaWQ9ImRsLWNsYWltLWV4ZWMiIGNsYXNzPSJkbC10YWIgYWN0aXZlIj5DbGFpbSBMMiBTdWJuYW1lPC9idXR0b24+PHNwYW4gaWQ9ImRsLWNsYWltLXN0YXR1cyIgc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiMyZGQ0YmY7YWxpZ24tc2VsZjpjZW50ZXIiPjwvc3Bhbj48L2Rpdj48ZGl2IGlkPSJkbC1tYXJrZXQtbGlzdCI+TG9hZGluZyBMMiBpZGVudGl0aWVzLi4uPC9kaXY+YDsKCiAgICBoMS5hZnRlcihiYXIsIG5hdiwgZ2FsUGFuZWwsIG1rdFBhbmVsKTsKCiAgICBuYXYucXVlcnlTZWxlY3RvckFsbCgiLmRsLXRhYiIpLmZvckVhY2goYnRuID0+IHsKICAgICAgYnRuLm9uY2xpY2sgPSAoKSA9PiB7CiAgICAgICAgbmF2LnF1ZXJ5U2VsZWN0b3JBbGwoIi5kbC10YWIiKS5mb3JFYWNoKGIgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCJhY3RpdmUiKSk7CiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoImFjdGl2ZSIpOwogICAgICAgIGNvbnN0IHQgPSBidG4uZ2V0QXR0cmlidXRlKCJkYXRhLXRhYiIpOwogICAgICAgIGdhbFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoImFjdGl2ZSIsIHQgPT09ICJnYWxsZXJ5Iik7CiAgICAgICAgbWt0UGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgiYWN0aXZlIiwgdCA9PT0gIm1hcmtldCIpOwogICAgICB9OwogICAgfSk7CgogICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLWNsYWltLWV4ZWMiKS5vbmNsaWNrID0gYXN5bmMgKCkgPT4gewogICAgICBjb25zdCBzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1jbGFpbS1zdGF0dXMiKTsKICAgICAgY29uc3QgcmF3SWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2xhaW0taWQiKS52YWx1ZTsKICAgICAgaWYgKHJhd0lkID09PSAiIikgeyBzdC50ZXh0Q29udGVudCA9ICJFbnRlciBhIFRva2VuIElEIjsgcmV0dXJuOyB9CiAgICAgIHRyeSB7CiAgICAgICAgY29uc3QgcHJvdiA9ICh3aW5kb3cuZmFyY2FzdGVyU2RrICYmIHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0Py5nZXRFdGhlcmV1bVByb3ZpZGVyKSA/IGF3YWl0IHdpbmRvdy5mYXJjYXN0ZXJTZGsud2FsbGV0LmdldEV0aGVyZXVtUHJvdmlkZXIoKSA6IHdpbmRvdy5ldGhlcmV1bTsKICAgICAgICBpZiAoIXByb3YpIHsgc3QudGV4dENvbnRlbnQgPSAiQ29ubmVjdCB3YWxsZXQgZmlyc3QiOyByZXR1cm47IH0KICAgICAgICBjb25zdCBhY2NzID0gYXdhaXQgcHJvdi5yZXF1ZXN0KHsgbWV0aG9kOiAiZXRoX3JlcXVlc3RBY2NvdW50cyIgfSk7CiAgICAgICAgY29uc3QgaGV4SWQgPSBCaWdJbnQocmF3SWQpLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2NCwgIjAiKTsKICAgICAgICBzdC50ZXh0Q29udGVudCA9ICJDb25maXJtaW5nIHR4Li4uIjsKICAgICAgICBjb25zdCB0eCA9IGF3YWl0IHByb3YucmVxdWVzdCh7IG1ldGhvZDogImV0aF9zZW5kVHJhbnNhY3Rpb24iLCBwYXJhbXM6IFt7IGZyb206IGFjY3NbMF0sIHRvOiBSRUdJU1RSQVIsIGRhdGE6ICIweGM1ZTI4MzMzIiArIGhleElkIH1dIH0pOwogICAgICAgIHN0LnRleHRDb250ZW50ID0gIkNsYWltZWQhIFR4OiAiICsgdHguc2xpY2UoMCwgMTApICsgIi4uLiI7CiAgICAgIH0gY2F0Y2ggKGUpIHsKICAgICAgICBzdC50ZXh0Q29udGVudCA9IGU/Lm1lc3NhZ2U/LnNsaWNlKDAsIDQ4KSB8fCAiVHggcmVqZWN0ZWQiOwogICAgICB9CiAgICB9OwoKICAgIGZldGNoKCIvYXBpL3N0YXRzIikudGhlbihyID0+IHIuanNvbigpKS50aGVuKGRhdGEgPT4gewogICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtc3RhdC1taW50ZWQiKS50ZXh0Q29udGVudCA9IGRhdGEudG90YWxNaW50ZWQgPz8gMDsKICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLXN0YXQtc3ViIikudGV4dENvbnRlbnQgPSBkYXRhLmNsYWltZWRTdWJuYW1lcyA/PyAwOwogICAgICBjb25zdCB0b2tlbnMgPSBkYXRhLnRva2VucyB8fCBbXTsKICAgICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1nYWxsZXJ5LWdyaWQiKTsKICAgICAgY29uc3QgbUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtbWFya2V0LWxpc3QiKTsKICAgICAgaWYgKCF0b2tlbnMubGVuZ3RoKSB7IGdyaWQudGV4dENvbnRlbnQgPSAiTm8gdG9rZW5zIGZvdW5kLiI7IHJldHVybjsgfQogICAgICBncmlkLmlubmVySFRNTCA9IHRva2Vucy5tYXAodCA9PiB7CiAgICAgICAgY29uc3Qgc2hvcnQgPSB0Lm93bmVyLnNsaWNlKDAsIDYpICsgIi4uLiIgKyB0Lm93bmVyLnNsaWNlKC00KTsKICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9ImRsLWNhcmQiPjxpbWcgc3JjPSIvb2cvJHt0LnRva2VuSWR9LnN2ZyIgbG9hZGluZz0ibGF6eSIgYWx0PSJUb2tlbiAjJHt0LnRva2VuSWR9Ij48ZGl2IGNsYXNzPSJkbC1jYXJkLWJvZHkiPjxkaXYgc3R5bGU9ImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjttYXJnaW4tYm90dG9tOjZweCI+PHN0cm9uZyBzdHlsZT0iY29sb3I6I2ZmZiI+VG9rZW4gIyR7dC50b2tlbklkfTwvc3Ryb25nPjxzcGFuIHN0eWxlPSJjb2xvcjojMzhiZGY4Ij4ke3QudG9rZW5JZH0uZHluYW1pY2xhYi5iYXNlLmV0aDwvc3Bhbj48L2Rpdj48ZGl2IHN0eWxlPSJjb2xvcjojOTRhM2I4O21hcmdpbi1ib3R0b206OHB4Ij5Pd25lcjogPGEgaHJlZj0iJHtTQ0FOX0FERFJ9JHt0Lm93bmVyfSIgdGFyZ2V0PSJfYmxhbmsiIHN0eWxlPSJjb2xvcjojMmRkNGJmIj4ke3Nob3J0fTwvYT48L2Rpdj48ZGl2IHN0eWxlPSJkaXNwbGF5OmZsZXg7Z2FwOjZweCI+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9InZhciBpPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2tlbklkSW5wdXQnKTtpZihpKXtpLnZhbHVlPSR7dC50b2tlbklkfTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9hZEJ0bicpPy5jbGljaygpO2RvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXRhYj1zeW50aF0nKT8uY2xpY2soKTt9Ij5Mb2FkPC9idXR0b24+PGEgY2xhc3M9ImRsLW1pbmktYnRuIiBocmVmPSIke09TX0JBU0V9JHt0LnRva2VuSWR9IiB0YXJnZXQ9Il9ibGFuayI+T3BlblNlYTwvYT48L2Rpdj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgICAgbUxpc3QuaW5uZXJIVE1MID0gdG9rZW5zLm1hcCh0ID0+IHsKICAgICAgICBjb25zdCBzaG9ydCA9IHQub3duZXIuc2xpY2UoMCwgNikgKyAiLi4uIiArIHQub3duZXIuc2xpY2UoLTQpOwogICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz0iZGwtcm93Ij48ZGl2PjxzdHJvbmcgc3R5bGU9ImNvbG9yOiMzOGJkZjgiPiR7dC50b2tlbklkfS5keW5hbWljbGFiLmJhc2UuZXRoPC9zdHJvbmc+IDxzcGFuIHN0eWxlPSJjb2xvcjojNjQ3NDhiIj4mcmFycjs8L3NwYW4+IDxhIGhyZWY9IiR7U0NBTl9BRERSfSR7dC5vd25lcn0iIHRhcmdldD0iX2JsYW5rIiBzdHlsZT0iY29sb3I6I2NiZDVlMSI+JHtzaG9ydH08L2E+PC9kaXY+PGRpdiBzdHlsZT0iZGlzcGxheTpmbGV4O2dhcDo2cHgiPjxhIGNsYXNzPSJkbC1taW5pLWJ0biIgaHJlZj0iJHtPU19CQVNFfSR7dC50b2tlbklkfSIgdGFyZ2V0PSJfYmxhbmsiPlRyYWRlIG9uIE9wZW5TZWE8L2E+PGJ1dHRvbiBjbGFzcz0iZGwtbWluaS1idG4iIG9uY2xpY2s9ImRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkbC1jbGFpbS1pZCcpLnZhbHVlPSR7dC50b2tlbklkfSI+U2VsZWN0ICMke3QudG9rZW5JZH08L2J1dHRvbj48L2Rpdj48L2Rpdj5gOwogICAgICB9KS5qb2luKCIiKTsKICAgIH0pLmNhdGNoKCgpID0+IHt9KTsKICB9CiAgaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICJsb2FkaW5nIikgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigiRE9NQ29udGVudExvYWRlZCIsIGluaXRIdWIpOwogIGVsc2UgaW5pdEh1YigpOwp9KSgpOwo8L3NjcmlwdD4='));</script>\n\n<style>\n@keyframes dlSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }\n.dl-vinyl-spin { animation: dlSpin 8s linear infinite; }\n.dl-vinyl-paused { animation-play-state: paused; }\n</style>\n<script>\n(function(){\n  const FACTORY_V3 = \"0x1c160370413eA6EE955E744961da9C0dc1Ed23c9\";\n  const SCAN_URL = \"https://blockscout.com\" + FACTORY_V3;\n  const OS_ITEM_BASE = atob(\"aHR0cHM6Ly9vcGVuc2VhLmlvL2l0ZW0vYmFzZS8=\") + FACTORY_V3 + \"/\";\n\n  function encodeMintStudioMedia(name, desc, provider, imageId, mediaId, mediaType, useOnChainSvg) {\n    const selector = \"0x84191d0e\";\n    const enc = new TextEncoder();\n    const strings = [name, desc, provider, imageId, mediaId, mediaType].map(s => enc.encode(s));\n    const pad32 = (n) => n.toString(16).padStart(64, \"0\");\n\n    let head = \"\";\n    let tail = \"\";\n    let currentOffset = 7 * 32;\n\n    for (let i = 0; i < 6; i++) {\n      head += pad32(currentOffset);\n      const bytes = strings[i];\n      const paddedLen = Math.ceil(bytes.length / 32) * 32;\n      let hexBytes = Array.from(bytes).map(b => b.toString(16).padStart(2, \"0\")).join(\"\");\n      hexBytes = hexBytes.padEnd(paddedLen * 2, \"0\");\n      tail += pad32(bytes.length) + hexBytes;\n      currentOffset += 32 + paddedLen;\n    }\n    head += pad32(useOnChainSvg ? 1 : 0);\n    return selector + head + tail;\n  }\n\n  function mountStudio(){\n    const nav = document.getElementById('dl-hub-nav'), mkt = document.getElementById('dl-panel-market');\n    if(!nav || !mkt || document.getElementById('dl-panel-studio')) return;\n\n    const b = document.createElement('button');\n    b.className = 'dl-tab';\n    b.setAttribute('data-tab', 'studio');\n    b.textContent = 'NFT Studio';\n    nav.appendChild(b);\n\n    const d = document.createElement('div');\n    d.id = 'dl-panel-studio';\n    d.className = 'dl-panel';\n    d.innerHTML = [\n      \"<div style='margin-bottom:12px'><strong style='color:#fff;font-size:15px'>DynamicLab NFT Studio V3 (Multimedia Base + IPFS / Irys)</strong><div style='font-size:12px;color:#94a3b8'>Upload any cover image + an MP3 track: your artwork automatically spins in sync with the audio on OpenSea.</div></div>\",\n      \"<div style='display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px'><input id='st-name' value='DynamicLab Artifact' placeholder='Artifact Title' style='flex:1;min-width:160px;background:#050811;border:1px solid #334155;color:#fff;padding:8px;border-radius:8px;font-family:monospace'><select id='st-provider' style='background:#050811;border:1px solid #334155;color:#38bdf8;padding:8px;border-radius:8px;font-size:12px;font-family:monospace'><option value='ipfs'>Upload Files (Pinata IPFS)</option><option value='irys'>Existing ID (Irys TX ID)</option></select></div>\",\n      \"<input id='st-desc' value='Created on DynamicLab Studio (Base Mainnet)' placeholder='Description' style='width:100%;box-sizing:border-box;background:#050811;border:1px solid #334155;color:#cbd5e1;padding:8px;border-radius:8px;margin-bottom:10px;font-size:12px'>\",\n      \"<div id='st-file-box' style='display:flex;flex-direction:column;gap:8px;margin-bottom:12px;padding:10px;background:#050811;border:1px solid #1e293b;border-radius:8px;font-size:12px;color:#cbd5e1'><label><strong>1. Audio / Video / Image File</strong> (MP3 recommended for OpenSea):<input id='st-main-file' type='file' accept='audio/mpeg,audio/mp3,video/mp4,image/gif,image/png,image/jpeg,image/webp' style='display:block;margin-top:4px;color:#38bdf8'></label><div id='st-cover-wrap' style='display:block;margin-top:6px;padding-top:8px;border-top:1px dashed #334155'><label><strong>2. Cover Artwork</strong> (Spins with audio — defaults to on-chain SVG):<input id='st-cover-file' type='file' accept='image/png,image/jpeg,image/webp' style='display:block;margin-top:4px;color:#2dd4bf'></label></div></div>\",\n      \"<div id='st-irys-box' style='display:none;flex-direction:column;gap:8px;margin-bottom:12px;padding:10px;background:#050811;border:1px solid #1e293b;border-radius:8px'><input id='st-irys-img' placeholder='Irys Image TX ID (empty = on-chain SVG)' style='background:#0f172a;border:1px solid #334155;color:#fff;padding:7px;border-radius:6px;font-family:monospace;font-size:12px'><input id='st-irys-media' placeholder='Irys Audio/Video TX ID' style='background:#0f172a;border:1px solid #334155;color:#fff;padding:7px;border-radius:6px;font-family:monospace;font-size:12px'></div>\",\n      \"<div id='st-preview-bar' style='display:none;align-items:center;gap:14px;padding:10px;margin-bottom:12px;background:#050811;border:1px solid #1e293b;border-radius:10px'><div style='position:relative;width:68px;height:68px;flex-shrink:0'><img id='st-disc-img' src='' style='width:68px;height:68px;border-radius:50%;object-fit:cover;border:2px solid #38bdf8' class='dl-vinyl-spin dl-vinyl-paused' /><div style='position:absolute;top:50%;left:50%;width:14px;height:14px;background:#050811;border:2px solid #38bdf8;border-radius:50%;transform:translate(-50%,-50%)'></div></div><div style='flex:1;min-width:180px'><div style='font-size:11px;color:#38bdf8;margin-bottom:4px;font-family:monospace'>OpenSea Spinning Vinyl Preview:</div><audio id='st-audio-prev' controls style='width:100%;height:32px'></audio></div></div>\",\n      \"<div style='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px'><button id='st-mint-btn' type='button' class='dl-tab active' style='font-size:13px;padding:9px 16px'>Upload &amp; Mint on Base</button><span id='st-msg' style='font-family:monospace;font-size:12px;color:#2dd4bf'></span></div>\",\n      \"<div id='st-list' style='background:#050811;border:1px solid #1e293b;border-radius:8px;padding:8px;font-family:monospace;font-size:11px;color:#94a3b8;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between'><span>Factory V3 (Verified): <a href='\" + SCAN_URL + \"' target='_blank' style='color:#38bdf8;text-decoration:underline'>0x1c16...23c9</a></span><span style='display:flex;gap:6px;align-items:center'><select id='st-showcase' style='background:#0f172a;border:1px solid #334155;color:#e2e8f0;padding:4px 8px;border-radius:6px;font-size:11px'><option value='\" + OS_ITEM_BASE + \"2'>#2 Chute Céleste (MP3)</option><option value='\" + atob(\"aHR0cHM6Ly9vcGVuc2VhLmlvL2Fzc2V0cy9iYXNlLzB4YjE3MDJiNTRmZDAyMWE4MjI2YjYwYWYyOTQ2NWQ2OGY0NTdjNWZkZg==\") + \"'>#0 Bluejay (v2)</option><option value='\" + atob(\"aHR0cHM6Ly9vcGVuc2VhLmlvL2Fzc2V0cy9iYXNlLzB4YjAzRkFFYkRDYTRGNTU1MTg1OWQ1NDkwODc4MDU0MjZmN0NhZUZDOUI=\") + \"'>#1 Space Drum</option></select><a id='st-os-link' href='\" + OS_ITEM_BASE + \"2' target='_blank' class='dl-mini-btn'>OpenSea</a></span></div>\"\n    ].join(\"\");\n    mkt.after(d);\n\n    nav.querySelectorAll('.dl-tab').forEach(btn => {\n      btn.onclick = () => {\n        nav.querySelectorAll('.dl-tab').forEach(x => x.classList.remove('active'));\n        btn.classList.add('active');\n        const t = btn.getAttribute('data-tab');\n        document.getElementById('dl-panel-gallery')?.classList.toggle('active', t === 'gallery');\n        document.getElementById('dl-panel-market')?.classList.toggle('active', t === 'market');\n        document.getElementById('dl-panel-studio')?.classList.toggle('active', t === 'studio');\n      };\n    });\n\n    const provSel = document.getElementById('st-provider');\n    const fileBox = document.getElementById('st-file-box');\n    const irysBox = document.getElementById('st-irys-box');\n    const mainFile = document.getElementById('st-main-file');\n    const coverWrap = document.getElementById('st-cover-wrap');\n    const coverFile = document.getElementById('st-cover-file');\n    const prevBar = document.getElementById('st-preview-bar');\n    const discImg = document.getElementById('st-disc-img');\n    const audPrev = document.getElementById('st-audio-prev');\n    const msg = document.getElementById('st-msg');\n    const scSel = document.getElementById('st-showcase');\n    const osLnk = document.getElementById('st-os-link');\n\n    if(scSel && osLnk) scSel.onchange = () => { osLnk.href = scSel.value; };\n    const stNameInp = document.getElementById('st-name');\n    if (stNameInp && !document.getElementById('st-ai-gen')) {\n      const aiBtn = document.createElement('button');\n      aiBtn.id = 'st-ai-gen'; aiBtn.type = 'button'; aiBtn.className = 'dl-mini-btn';\n      aiBtn.style.cssText = 'border-color:#f472b6;color:#f472b6;font-weight:600;';\n      aiBtn.textContent = '✨ AI Title & Desc (Gemini)';\n      provSel.after(aiBtn);\n      aiBtn.onclick = async () => {\n        const orig = aiBtn.textContent; aiBtn.textContent = '⏳ Gemini...'; aiBtn.disabled = true;\n        try {\n          const f1 = mainFile.files && mainFile.files[0] ? mainFile.files[0].name : '';\n          const f2 = coverFile.files && coverFile.files[0] ? coverFile.files[0].name : '';\n          const hint = [f1, f2].filter(Boolean).join(', ') || 'on-chain generative vinyl artifact on Base';\n          const r = await fetch('/api/gemini', {\n            method: 'POST', headers: { 'Content-Type': 'application/json' },\n            body: JSON.stringify({\n              systemInstruction: 'Reply ONLY with valid JSON having two keys: title (poetic NFT title, max 4 words) and description (1 short sentence, max 130 chars). No markdown.',\n              prompt: 'Generate a title and description for an audio-visual NFT on Base inspired by: ' + hint\n            })\n          });\n          const d = await r.json();\n          const clean = (d.reply || '').replace(/```json|```/g, '').trim();\n          const parsed = JSON.parse(clean);\n          if (parsed.title) stNameInp.value = parsed.title;\n          const stDescInp = document.getElementById('st-desc');\n          if (stDescInp && parsed.description) stDescInp.value = parsed.description;\n          msg.textContent = 'Titre & description générés par Gemini !';\n        } catch (err) { msg.textContent = 'Erreur Gemini'; }\n        aiBtn.textContent = orig; aiBtn.disabled = false;\n      };\n    }\n\n\n    audPrev.onplay = () => discImg.classList.remove('dl-vinyl-paused');\n    audPrev.onpause = () => discImg.classList.add('dl-vinyl-paused');\n    audPrev.onended = () => discImg.classList.add('dl-vinyl-paused');\n\n    provSel.onchange = () => {\n      const isIrys = provSel.value === 'irys';\n      fileBox.style.display = isIrys ? 'none' : 'flex';\n      irysBox.style.display = isIrys ? 'flex' : 'none';\n    };\n\n    function getMediaType(f) {\n      if (!f) return 'image';\n      if (f.type.startsWith('audio/')) return 'audio';\n      if (f.type.startsWith('video/')) return 'video';\n      if (f.type === 'image/gif') return 'gif';\n      return 'image';\n    }\n\n    function updatePreview() {\n      const f = mainFile.files.item(0);\n      const cf = coverFile.files.item(0);\n      if (!f) return;\n      const t = getMediaType(f);\n      coverWrap.style.display = (t === 'audio' || t === 'video') ? 'block' : 'none';\n\n      if (t === 'audio') {\n        prevBar.style.display = 'flex';\n        audPrev.src = URL.createObjectURL(f);\n        if (cf) {\n          discImg.src = URL.createObjectURL(cf);\n        } else {\n          const ns = atob('aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=');\n          const svg = \"<svg xmlns='\" + ns + \"' viewBox='0 0 200 200'><rect width='200' height='200' fill='#0f172a'/><circle cx='100' cy='100' r='70' fill='#0284c7' stroke='#38bdf8' stroke-width='4'/></svg>\";\n          discImg.src = 'data:image/svg+xml;base64,' + btoa(svg);\n        }\n      } else {\n        prevBar.style.display = 'none';\n      }\n\n      if (f.name.toLowerCase().endsWith('.wav')) {\n        msg.textContent = 'Tip: .MP3 is recommended for OpenSea native spinning audio player.';\n      } else {\n        msg.textContent = '';\n      }\n    }\n\n    mainFile.onchange = updatePreview;\n    coverFile.onchange = updatePreview;\n\n    async function uploadFile(file) {\n      const fd = new FormData();\nfd.append('file', file);\nfd.append('provider', 'ipfs');\nconst r = await fetch('/api/upload-media', { method: 'POST', body: fd });\nconst j = await r.json();\nif (!r.ok || !j.ok) throw new Error(j.error || 'IPFS upload failed');\nreturn j.cid;\n}\nconst __dlProviders = new Array();\nwindow.addEventListener('eip6963:announceProvider', e => { if (e && e.detail && e.detail.provider) __dlProviders.push(e.detail); });\nwindow.dispatchEvent(new Event('eip6963:requestProvider'));\ndocument.getElementById('st-mint-btn').onclick = async () => {\nconst btn = document.getElementById('st-mint-btn');\ntry {\nconst name = document.getElementById('st-name').value.trim() || 'DynamicLab Artifact';\nconst desc = document.getElementById('st-desc').value.trim() || 'DynamicLab Studio V3 on Base';\nconst provider = provSel.value;\nlet imageId = '';\nlet mediaId = '';\nlet mediaType = 'image';\nlet useOnChainSvg = false;\nbtn.disabled = true;\nif (provider === 'ipfs') {\nconst f = mainFile.files.item(0);\nif (!f) { msg.textContent = 'Please select a media file first.'; btn.disabled = false; return; }\nmediaType = getMediaType(f);\nif (mediaType === 'image' || mediaType === 'gif') {\nmsg.textContent = 'Uploading image to Pinata IPFS...';\nimageId = await uploadFile(f);\nif (mediaType === 'gif') mediaId = imageId;\n} else {\nmsg.textContent = 'Uploading ' + mediaType.toUpperCase() + ' to Pinata IPFS...';\nmediaId = await uploadFile(f);\nconst cf = coverFile.files.item(0);\nif (cf) {\nmsg.textContent = 'Uploading cover artwork to Pinata IPFS...';\nimageId = await uploadFile(cf);\n} else {\nuseOnChainSvg = true;\n}\n}\n} else {\nimageId = document.getElementById('st-irys-img').value.trim();\nmediaId = document.getElementById('st-irys-media').value.trim();\nif (!imageId && !mediaId) { msg.textContent = 'Enter an Irys TX ID.'; btn.disabled = false; return; }\nif (!imageId) useOnChainSvg = true;\nmediaType = mediaId ? 'audio' : 'image';\n}\nwindow.dispatchEvent(new Event('eip6963:requestProvider'));\nawait new Promise(r => setTimeout(r, 100));\nconst picked = __dlProviders.find(x => /metamask|rabby/i.test(x && x.info && x.info.name || '')) || __dlProviders.find(x => /coinbase/i.test(x && x.info && x.info.name || '')) || __dlProviders.at(0);\nconst pv = picked ? picked.provider : window.ethereum;\nif (!pv || typeof pv.request !== 'function') { msg.textContent = 'Please connect your Base wallet.'; btn.disabled = false; return; }\nconst ac = await pv.request({ method: 'eth_requestAccounts' });\nmsg.textContent = 'Confirm transaction in your wallet...';\ntry { await pv.request({ method: 'wallet_switchEthereumChain', params: new Array({ chainId: '0x2105' }) }); } catch (_) {}\nconst calldata = encodeMintStudioMedia(name, desc, provider, imageId, mediaId, mediaType, useOnChainSvg);\nconst txHash = await pv.request({\nmethod: 'eth_sendTransaction',\nparams: new Array({ from: ac.at(0), to: FACTORY_V3, value: '0x0', data: calldata, chainId: '0x2105' })\n});\nmsg.textContent = 'Transaction sent! Waiting for Base confirmation...';\nlet mintedTokenId = null;\nfor (let attempt = 0; attempt < 25; attempt++) {\n  await new Promise(r => setTimeout(r, 2000));\n  const recRes = await fetch('/rpc', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getTransactionReceipt', params: [txHash] })\n  }).then(r => r.json()).catch(() => null);\n  const receipt = recRes && recRes.result;\n  if (receipt && receipt.logs) {\n    for (const lg of receipt.logs) {\n      if (lg.address && lg.address.toLowerCase() === FACTORY_V3.toLowerCase() && lg.topics) {\n        if (lg.topics.length >= 4 && lg.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') {\n          mintedTokenId = BigInt(lg.topics[3]).toString(10);\n          break;\n        }\n        if (lg.topics.length >= 2 && mintedTokenId === null) {\n          mintedTokenId = BigInt(lg.topics[1]).toString(10);\n        }\n      }\n    }\n    break;\n  }\n}\nif (mintedTokenId !== null) {\n  const osUrl = OS_ITEM_BASE + mintedTokenId;\n  msg.innerHTML = 'Minted Token #' + mintedTokenId + '! <a href=\"' + osUrl + '\" target=\"_blank\" style=\"color:#38bdf8;text-decoration:underline;font-weight:700\">View on OpenSea ↗</a>';\n  if (scSel) {\n    const opt = document.createElement('option');\n    opt.value = osUrl;\n    opt.textContent = '#' + mintedTokenId + ' ' + name;\n    scSel.prepend(opt);\n    scSel.value = osUrl;\n    if (osLnk) osLnk.href = osUrl;\n  }\n  fetch('/api/refresh-nft', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ contractAddress: FACTORY_V3, tokenId: mintedTokenId })\n  }).catch(() => {});\n} else {\n  msg.innerHTML = 'Mint confirmed! Tx: ' + String(txHash).slice(0, 12) + '...';\n}\n} catch (e) {\nmsg.textContent = String(e && e.message || e).slice(0, 75);\n} finally {\nbtn.disabled = false;\n}\n};\n}\nif(document.readyState==='loading') document.addEventListener('DOMContentLoaded', mountStudio);\nelse mountStudio();\nsetTimeout(mountStudio, 800);\n})();\n</script><script>eval(atob('CihmdW5jdGlvbigpewogIGNvbnN0IFdISVRFTElTVF9BRERSID0gIjB4YjRhNzQ5MTI1YzFjMTk3YWM0MzhmZjQ3OTRhNWMzNTBkYTMzN2FmMyI7CgogIGFzeW5jIGZ1bmN0aW9uIHZlcmlmeVdoaXRlbGlzdGVkKHRhcmdldCkgewogICAgaWYgKCF0YXJnZXQgfHwgIS9eMHhbYS1mQS1GMC05XXs0MH0kLy50ZXN0KHRhcmdldCkpIHJldHVybiBmYWxzZTsKICAgIGNvbnN0IGRhdGEgPSAiMHgzYWYzMmFiZiIgKyB0YXJnZXQudG9Mb3dlckNhc2UoKS5zbGljZSgyKS5wYWRTdGFydCg2NCwgIjAiKTsKICAgIGNvbnN0IHIgPSBhd2FpdCBmZXRjaCgiL3JwYyIsIHsKICAgICAgbWV0aG9kOiAiUE9TVCIsCiAgICAgIGhlYWRlcnM6IHsgIkNvbnRlbnQtVHlwZSI6ICJhcHBsaWNhdGlvbi9qc29uIiB9LAogICAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IGpzb25ycGM6ICIyLjAiLCBpZDogMSwgbWV0aG9kOiAiZXRoX2NhbGwiLCBwYXJhbXM6IFt7IHRvOiBXSElURUxJU1RfQUREUiwgZGF0YSB9LCAibGF0ZXN0Il0gfSkKICAgIH0pLnRoZW4oeCA9PiB4Lmpzb24oKSk7CiAgICByZXR1cm4gQm9vbGVhbihyICYmIHIucmVzdWx0ICYmIEJpZ0ludChyLnJlc3VsdCkgPT09IDFuKTsKICB9CgogIGZ1bmN0aW9uIHdyYXBQcm92aWRlcihwdikgewogICAgaWYgKCFwdiB8fCBwdi5fX2RsV2hpdGVsaXN0V3JhcHBlZCkgcmV0dXJuIHB2OwogICAgY29uc3Qgb3JpZ1JlcXVlc3QgPSBwdi5yZXF1ZXN0LmJpbmQocHYpOwogICAgcHYucmVxdWVzdCA9IGFzeW5jIGZ1bmN0aW9uKGFyZ3MpIHsKICAgICAgaWYgKGFyZ3MgJiYgYXJncy5tZXRob2QgPT09ICJldGhfc2VuZFRyYW5zYWN0aW9uIiAmJiBBcnJheS5pc0FycmF5KGFyZ3MucGFyYW1zKSAmJiBhcmdzLnBhcmFtc1swXSAmJiBhcmdzLnBhcmFtc1swXS50bykgewogICAgICAgIGNvbnN0IGRlc3QgPSBhcmdzLnBhcmFtc1swXS50bzsKICAgICAgICBjb25zdCBvayA9IGF3YWl0IHZlcmlmeVdoaXRlbGlzdGVkKGRlc3QpOwogICAgICAgIGlmICghb2spIHsKICAgICAgICAgIGNvbnN0IGFsZXJ0TXNnID0gIlPDiUNVUklUw4kgRFlOQU1JQ0xBQiA6IEwnYWRyZXNzZSBjaWJsZSAoIiArIGRlc3QgKyAiKSBuJ2VzdCBQQVMgZGFucyBsYSBXaGl0ZWxpc3Qgb2ZmaWNpZWxsZSAoIiArIFdISVRFTElTVF9BRERSICsgIikuIFRyYW5zYWN0aW9uIGJsb3F1w6llIChhbnRpLXNwb29maW5nIC8gYW50aS1wb2lzb25pbmcpLiI7CiAgICAgICAgICBhbGVydChhbGVydE1zZyk7CiAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoYWxlcnRNc2cpOwogICAgICAgIH0KICAgICAgfQogICAgICByZXR1cm4gb3JpZ1JlcXVlc3QoYXJncyk7CiAgICB9OwogICAgcHYuX19kbFdoaXRlbGlzdFdyYXBwZWQgPSB0cnVlOwogICAgcmV0dXJuIHB2OwogIH0KCiAgaWYgKHdpbmRvdy5ldGhlcmV1bSkgd3JhcFByb3ZpZGVyKHdpbmRvdy5ldGhlcmV1bSk7CiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoImVpcDY5NjM6YW5ub3VuY2VQcm92aWRlciIsIGZ1bmN0aW9uKGUpIHsKICAgIGlmIChlICYmIGUuZGV0YWlsICYmIGUuZGV0YWlsLnByb3ZpZGVyKSB3cmFwUHJvdmlkZXIoZS5kZXRhaWwucHJvdmlkZXIpOwogIH0pOwoKICBmdW5jdGlvbiBtb3VudEFnZW50c1RhYigpIHsKICAgIGNvbnN0IG5hdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1odWItbmF2Iik7CiAgICBjb25zdCBzdHVkaW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtcGFuZWwtc3R1ZGlvIikgfHwgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLXBhbmVsLW1hcmtldCIpOwogICAgaWYgKCFuYXYgfHwgIXN0dWRpbyB8fCBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtcGFuZWwtYWdlbnRzIikpIHJldHVybjsKCiAgICBjb25zdCB0YWIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKTsKICAgIHRhYi5jbGFzc05hbWUgPSAiZGwtdGFiIjsKICAgIHRhYi5zZXRBdHRyaWJ1dGUoImRhdGEtdGFiIiwgImFnZW50cyIpOwogICAgdGFiLnRleHRDb250ZW50ID0gIkFJIEFnZW50cyAoRVJDLTgwMDQpIjsKICAgIG5hdi5hcHBlbmRDaGlsZCh0YWIpOwoKICAgIGNvbnN0IHBhbmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBwYW5lbC5pZCA9ICJkbC1wYW5lbC1hZ2VudHMiOwogICAgcGFuZWwuY2xhc3NOYW1lID0gImRsLXBhbmVsIjsKICAgIHBhbmVsLmlubmVySFRNTCA9IFsKICAgICAgIjxkaXYgc3R5bGU9J2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7ZmxleC13cmFwOndyYXA7Z2FwOjhweDttYXJnaW4tYm90dG9tOjEycHgnPiIsCiAgICAgICI8ZGl2PjxzdHJvbmcgc3R5bGU9J2NvbG9yOiNmZmY7Zm9udC1zaXplOjE1cHgnPkNvbnN0ZWxsYXRpb24gTWVzaCDigJQgQXV0b25vbW91cyBBZ2VudHMgKEJhc2UgTWFpbm5ldCk8L3N0cm9uZz4iLAogICAgICAiPGRpdiBzdHlsZT0nZm9udC1zaXplOjEycHg7Y29sb3I6Izk0YTNiOCc+T24tY2hhaW4gRVJDLTgwMDQgaWRlbnRpdGllcyArIHg0MDIgbWljcm9wYXltZW50cyBwcm90ZWN0ZWQgYnkgPGEgaHJlZj0naHR0cHM6Ly9iYXNlc2Nhbi5vcmciICsgV0hJVEVMSVNUX0FERFIgKyAiJyB0YXJnZXQ9J19ibGFuaycgc3R5bGU9J2NvbG9yOiMzNGQzOTk7dGV4dC1kZWNvcmF0aW9uOnVuZGVybGluZSc+RHluYW1pY0xhYldoaXRlbGlzdDwvYT4uPC9kaXY+PC9kaXY+IiwKICAgICAgIjxzcGFuIHN0eWxlPSdmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjExcHg7Y29sb3I6IzM0ZDM5OTtiYWNrZ3JvdW5kOiMwNTA4MTE7Ym9yZGVyOjFweCBzb2xpZCAjMWUyOTNiO3BhZGRpbmc6NHB4IDhweDtib3JkZXItcmFkaXVzOjZweCc+QW50aS1Qb2lzb25pbmcgQWN0aXZlPC9zcGFuPiIsCiAgICAgICI8L2Rpdj4iLAogICAgICAiPGRpdiBpZD0nZGwtYWdlbnRzLWxpc3QnIHN0eWxlPSdkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpdCxtaW5tYXgoMjYwcHgsMWZyKSk7Z2FwOjEwcHg7bWFyZ2luLWJvdHRvbToxMnB4O2ZvbnQtZmFtaWx5Om1vbm9zcGFjZTtmb250LXNpemU6MTJweCc+TG9hZGluZyBFUkMtODAwNCBub2Rlcy4uLjwvZGl2PiIsCiAgICAgICI8ZGl2IHN0eWxlPSdiYWNrZ3JvdW5kOiMwNTA4MTE7Ym9yZGVyOjFweCBzb2xpZCAjMWUyOTNiO2JvcmRlci1yYWRpdXM6OHB4O3BhZGRpbmc6MTBweDtmb250LWZhbWlseTptb25vc3BhY2U7Zm9udC1zaXplOjExcHg7Y29sb3I6Izk0YTNiODtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47ZmxleC13cmFwOndyYXA7Z2FwOjhweCc+IiwKICAgICAgIjxzcGFuPlJlZ2lzdHJ5OiA8YSBocmVmPSdodHRwczovL2Jhc2VzY2FuLm9yZycgdGFyZ2V0PSdfYmxhbmsnIHN0eWxlPSdjb2xvcjojMzhiZGY4Jz4weDgwMDQuLi5hNDMyPC9hPjwvc3Bhbj4iLAogICAgICAiPHNwYW4+U2FmZSBUcmVhc3VyeTogPGEgaHJlZj0naHR0cHM6Ly9iYXNlc2Nhbi5vcmcnIHRhcmdldD0nX2JsYW5rJyBzdHlsZT0nY29sb3I6IzM4YmRmOCc+MHhFZGRELi4uZDMwNjwvYT48L3NwYW4+IiwKICAgICAgIjwvZGl2PiIKICAgIF0uam9pbigiIik7CiAgICBzdHVkaW8uYWZ0ZXIocGFuZWwpOwoKICAgIG5hdi5xdWVyeVNlbGVjdG9yQWxsKCIuZGwtdGFiIikuZm9yRWFjaChidG4gPT4gewogICAgICBidG4ub25jbGljayA9ICgpID0+IHsKICAgICAgICBuYXYucXVlcnlTZWxlY3RvckFsbCgiLmRsLXRhYiIpLmZvckVhY2goeCA9PiB4LmNsYXNzTGlzdC5yZW1vdmUoImFjdGl2ZSIpKTsKICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgiYWN0aXZlIik7CiAgICAgICAgY29uc3QgdCA9IGJ0bi5nZXRBdHRyaWJ1dGUoImRhdGEtdGFiIik7CiAgICAgICAgWyJnYWxsZXJ5IiwgIm1hcmtldCIsICJzdHVkaW8iLCAiYWdlbnRzIl0uZm9yRWFjaChrID0+IHsKICAgICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1wYW5lbC0iICsgayk/LmNsYXNzTGlzdC50b2dnbGUoImFjdGl2ZSIsIHQgPT09IGspOwogICAgICAgIH0pOwogICAgICB9OwogICAgfSk7CgogICAgZmV0Y2goIi9hcGkvbWVzaC9zdGF0dXMiKS50aGVuKHIgPT4gci5qc29uKCkpLnRoZW4oZGF0YSA9PiB7CiAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1hZ2VudHMtbGlzdCIpOwogICAgICBpZiAoIWJveCB8fCAhZGF0YS5ub2RlcykgcmV0dXJuOwogICAgICBib3guaW5uZXJIVE1MID0gZGF0YS5ub2Rlcy5tYXAobiA9PiB7CiAgICAgICAgY29uc3QgbSA9IG4ubWFuaWZlc3QgfHwge307CiAgICAgICAgY29uc3QgYTJhID0gKG0uc2VydmljZXMgJiYgbS5zZXJ2aWNlc1swXSAmJiBtLnNlcnZpY2VzWzBdLmVuZHBvaW50KSB8fCBuLnVybDsKICAgICAgICBjb25zdCBiYWRnZSA9IG4ub25saW5lID8gIjxzcGFuIHN0eWxlPSdjb2xvcjojMzRkMzk5Jz5PTkxJTkU8L3NwYW4+IiA6ICI8c3BhbiBzdHlsZT0nY29sb3I6I2Y4NzE3MSc+T0ZGTElORTwvc3Bhbj4iOwogICAgICAgIHJldHVybiBbCiAgICAgICAgICAiPGRpdiBzdHlsZT0nYmFja2dyb3VuZDojMDUwODExO2JvcmRlcjoxcHggc29saWQgIzFlMjkzYjtib3JkZXItcmFkaXVzOjEwcHg7cGFkZGluZzoxMnB4Jz4iLAogICAgICAgICAgIjxkaXYgc3R5bGU9J2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjttYXJnaW4tYm90dG9tOjZweCc+PHN0cm9uZyBzdHlsZT0nY29sb3I6IzM4YmRmOCc+IyIgKyBuLmlkICsgIiAiICsgKG0ubmFtZSB8fCBuLnJvbGUpICsgIjwvc3Ryb25nPiIgKyBiYWRnZSArICI8L2Rpdj4iLAogICAgICAgICAgIjxkaXYgc3R5bGU9J2NvbG9yOiNjYmQ1ZTE7Zm9udC1zaXplOjExcHg7bWFyZ2luLWJvdHRvbTo4cHg7bGluZS1oZWlnaHQ6MS40Jz4iICsgKG0uZGVzY3JpcHRpb24gfHwgbi5yb2xlKSArICI8L2Rpdj4iLAogICAgICAgICAgIjxkaXYgc3R5bGU9J2Rpc3BsYXk6ZmxleDtnYXA6NnB4O2ZsZXgtd3JhcDp3cmFwJz4iLAogICAgICAgICAgIjxhIGhyZWY9JyIgKyBuLnVybCArICInIHRhcmdldD0nX2JsYW5rJyBjbGFzcz0nZGwtbWluaS1idG4nPmFnZW50Lmpzb248L2E+IiwKICAgICAgICAgICI8YnV0dG9uIHR5cGU9J2J1dHRvbicgY2xhc3M9J2RsLW1pbmktYnRuJyBvbmNsaWNrPSJuYXZpZ2F0b3IuY2xpcGJvYXJkLndyaXRlVGV4dCgnIiArIGEyYSArICInKTt0aGlzLnRleHRDb250ZW50PSdDb3BpZWQgQTJBISc7c2V0VGltZW91dCgoKT0+dGhpcy50ZXh0Q29udGVudD0nQ29weSBBMkEgVVJMJywxNTAwKSI+Q29weSBBMkEgVVJMPC9idXR0b24+IiwKICAgICAgICAgICI8L2Rpdj48L2Rpdj4iCiAgICAgICAgXS5qb2luKCIiKTsKICAgICAgfSkuam9pbigiIik7CiAgICB9KS5jYXRjaCgoKSA9PiB7fSk7CiAgfQoKICBpZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gImxvYWRpbmciKSBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJET01Db250ZW50TG9hZGVkIiwgbW91bnRBZ2VudHNUYWIpOwogIGVsc2UgbW91bnRBZ2VudHNUYWIoKTsKICBzZXRUaW1lb3V0KG1vdW50QWdlbnRzVGFiLCAxMjAwKTsKfSkoKTsK'));</script><script>eval(atob('CihmdW5jdGlvbigpewogIGZ1bmN0aW9uIG1vdW50TWVzaENoYXQoKSB7CiAgICBjb25zdCBwYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1wYW5lbC1hZ2VudHMiKTsKICAgIGlmICghcGFuZWwgfHwgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLW1lc2gtY2hhdC1ib3giKSkgcmV0dXJuOwoKICAgIGNvbnN0IGZvb3RlciA9IHBhbmVsLmxhc3RFbGVtZW50Q2hpbGQ7CiAgICBjb25zdCBjaGF0Qm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2Iik7CiAgICBjaGF0Qm94LmlkID0gImRsLW1lc2gtY2hhdC1ib3giOwogICAgY2hhdEJveC5zdHlsZS5jc3NUZXh0ID0gImJhY2tncm91bmQ6IzA1MDgxMTtib3JkZXI6MXB4IHNvbGlkICMxZTI5M2I7Ym9yZGVyLXJhZGl1czoxMHB4O3BhZGRpbmc6MTJweDttYXJnaW4tYm90dG9tOjEycHg7Zm9udC1mYW1pbHk6bW9ub3NwYWNlIjsKICAgIGNoYXRCb3guaW5uZXJIVE1MID0gWwogICAgICAiPGRpdiBzdHlsZT0nZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtmbGV4LXdyYXA6d3JhcDtnYXA6OHB4O21hcmdpbi1ib3R0b206OHB4Jz4iLAogICAgICAiPHN0cm9uZyBzdHlsZT0nY29sb3I6IzM4YmRmODtmb250LXNpemU6MTJweCc+TGl2ZSBBMkEgQ29uc29sZSDigJQgRGlyZWN0IEFnZW50IERpYWxvZ3VlPC9zdHJvbmc+IiwKICAgICAgIjxzZWxlY3QgaWQ9J2RsLWNoYXQtYWdlbnQnIHN0eWxlPSdiYWNrZ3JvdW5kOiMwZjE3MmE7Y29sb3I6I2UyZThmMDtib3JkZXI6MXB4IHNvbGlkICMzMzQxNTU7Ym9yZGVyLXJhZGl1czo2cHg7cGFkZGluZzo0cHggOHB4O2ZvbnQtc2l6ZToxMXB4O2ZvbnQtZmFtaWx5Om1vbm9zcGFjZSc+IiwKICAgICAgIjxvcHRpb24gdmFsdWU9JzEyMzg3NjAnPiMxMjM4NzYwIOKAlCBkeW5hbWljbGFiIChNYXN0ZXIgTm9kZSk8L29wdGlvbj4iLAogICAgICAiPG9wdGlvbiB2YWx1ZT0nMTI0MjcwNCc+IzEyNDI3MDQg4oCUIG1lbWUtYWdlbnRzIChXZWIzICYgU2VudGltZW50KTwvb3B0aW9uPiIsCiAgICAgICI8b3B0aW9uIHZhbHVlPScxMjQzNjU1Jz4jMTI0MzY1NSDigJQgdHJhZGluZy1hcHAgKERlRmkgJiBCYXNlIE1hcmtldHMpPC9vcHRpb24+IiwKICAgICAgIjwvc2VsZWN0PjwvZGl2PiIsCiAgICAgICI8ZGl2IGlkPSdkbC1jaGF0LWxvZycgc3R5bGU9J2JhY2tncm91bmQ6IzAyMDYxNztib3JkZXI6MXB4IHNvbGlkICMxZTI5M2I7Ym9yZGVyLXJhZGl1czo4cHg7cGFkZGluZzoxMHB4O21pbi1oZWlnaHQ6MTEwcHg7bWF4LWhlaWdodDoyNjBweDtvdmVyZmxvdy15OmF1dG87Zm9udC1zaXplOjEycHg7Y29sb3I6I2NiZDVlMTtsaW5lLWhlaWdodDoxLjU7bWFyZ2luLWJvdHRvbTo4cHg7d2hpdGUtc3BhY2U6cHJlLXdyYXAnPlNlbGVjdCBhbiBFUkMtODAwNCBhZ2VudCBhYm92ZSBhbmQgc2VuZCBhIHByb21wdCB0byBpbnRlcmFjdCBsaXZlIG9uIEJhc2UgQ29uc3RlbGxhdGlvbi4uLjwvZGl2PiIsCiAgICAgICI8Zm9ybSBpZD0nZGwtY2hhdC1mb3JtJyBzdHlsZT0nZGlzcGxheTpmbGV4O2dhcDo4cHgnPiIsCiAgICAgICI8aW5wdXQgaWQ9J2RsLWNoYXQtaW5wdXQnIHR5cGU9J3RleHQnIG1heGxlbmd0aD0nODAwJyBwbGFjZWhvbGRlcj0nQXNrICMxMjM4NzYwLCAjMTI0MjcwNCBvciAjMTI0MzY1NS4uLicgc3R5bGU9J2ZsZXg6MTtiYWNrZ3JvdW5kOiMwZjE3MmE7Y29sb3I6I2ZmZjtib3JkZXI6MXB4IHNvbGlkICMzMzQxNTU7Ym9yZGVyLXJhZGl1czo2cHg7cGFkZGluZzo4cHggMTBweDtmb250LXNpemU6MTJweDtmb250LWZhbWlseTptb25vc3BhY2U7b3V0bGluZTpub25lJyAvPiIsCiAgICAgICI8YnV0dG9uIGlkPSdkbC1jaGF0LXNlbmQnIHR5cGU9J3N1Ym1pdCcgY2xhc3M9J2RsLW1pbmktYnRuJyBzdHlsZT0ncGFkZGluZzo4cHggMTRweDtiYWNrZ3JvdW5kOiMwMjg0Yzc7Y29sb3I6I2ZmZjtib3JkZXItY29sb3I6IzAyODRjNztjdXJzb3I6cG9pbnRlcic+U2VuZCBBMkE8L2J1dHRvbj4iLAogICAgICAiPC9mb3JtPiIKICAgIF0uam9pbigiIik7CgogICAgaWYgKGZvb3RlcikgcGFuZWwuaW5zZXJ0QmVmb3JlKGNoYXRCb3gsIGZvb3Rlcik7CiAgICBlbHNlIHBhbmVsLmFwcGVuZENoaWxkKGNoYXRCb3gpOwoKICAgIGNvbnN0IGZvcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2hhdC1mb3JtIik7CiAgICBjb25zdCBpbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC1jaGF0LWlucHV0Iik7CiAgICBjb25zdCBzZWxlY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2hhdC1hZ2VudCIpOwogICAgY29uc3QgbG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLWNoYXQtbG9nIik7CiAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtY2hhdC1zZW5kIik7CgogICAgZm9ybS5hZGRFdmVudExpc3RlbmVyKCJzdWJtaXQiLCBhc3luYyBmdW5jdGlvbihlKSB7CiAgICAgIGUucHJldmVudERlZmF1bHQoKTsKICAgICAgY29uc3QgcHJvbXB0ID0gaW5wdXQudmFsdWUudHJpbSgpOwogICAgICBpZiAoIXByb21wdCkgcmV0dXJuOwogICAgICBjb25zdCBhZ2VudElkID0gTnVtYmVyKHNlbGVjdC52YWx1ZSk7CiAgICAgIGNvbnN0IGxhYmVsID0gc2VsZWN0Lm9wdGlvbnNbc2VsZWN0LnNlbGVjdGVkSW5kZXhdLnRleHQ7CgogICAgICBsb2cuaW5uZXJIVE1MICs9ICJcblxuPHNwYW4gc3R5bGU9J2NvbG9yOiM5NGEzYjgnPiZndDsgWW91IFsiICsgbGFiZWwgKyAiXTo8L3NwYW4+ICIgKyBwcm9tcHQucmVwbGFjZSgvPC9nLCAiJmx0OyIpOwogICAgICBsb2cuc2Nyb2xsVG9wID0gbG9nLnNjcm9sbEhlaWdodDsKICAgICAgaW5wdXQudmFsdWUgPSAiIjsKICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTsKICAgICAgYnRuLnRleHRDb250ZW50ID0gIlRoaW5raW5nLi4uIjsKCiAgICAgIHRyeSB7CiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goIi9hcGkvbWVzaC9jaGF0IiwgewogICAgICAgICAgbWV0aG9kOiAiUE9TVCIsCiAgICAgICAgICBoZWFkZXJzOiB7ICJDb250ZW50LVR5cGUiOiAiYXBwbGljYXRpb24vanNvbiIgfSwKICAgICAgICAgIGJvZHk6IEpTT04uc3RyaW5naWZ5KHsgYWdlbnRJZCwgcHJvbXB0IH0pCiAgICAgICAgfSk7CiAgICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlcy5qc29uKCk7CiAgICAgICAgY29uc3QgcmVwbHkgPSAoZGF0YS5yZXBseSB8fCBkYXRhLmVycm9yIHx8ICJObyByZXNwb25zZSIpLnJlcGxhY2UoLzwvZywgIiZsdDsiKTsKICAgICAgICBsb2cuaW5uZXJIVE1MICs9ICJcbjxzcGFuIHN0eWxlPSdjb2xvcjojMzRkMzk5Jz4mbHQ7IEFnZW50ICMiICsgYWdlbnRJZCArICI6PC9zcGFuPiAiICsgcmVwbHk7CiAgICAgIH0gY2F0Y2ggKGVycikgewogICAgICAgIGxvZy5pbm5lckhUTUwgKz0gIlxuPHNwYW4gc3R5bGU9J2NvbG9yOiNmODcxNzEnPiEgRXJyb3I6ICIgKyBTdHJpbmcoZXJyKSArICI8L3NwYW4+IjsKICAgICAgfSBmaW5hbGx5IHsKICAgICAgICBidG4uZGlzYWJsZWQgPSBmYWxzZTsKICAgICAgICBidG4udGV4dENvbnRlbnQgPSAiU2VuZCBBMkEiOwogICAgICAgIGxvZy5zY3JvbGxUb3AgPSBsb2cuc2Nyb2xsSGVpZ2h0OwogICAgICB9CiAgICB9KTsKICB9CgogIGNvbnN0IG9icyA9IG5ldyBNdXRhdGlvbk9ic2VydmVyKG1vdW50TWVzaENoYXQpOwogIG9icy5vYnNlcnZlKGRvY3VtZW50LmRvY3VtZW50RWxlbWVudCwgeyBjaGlsZExpc3Q6IHRydWUsIHN1YnRyZWU6IHRydWUgfSk7CiAgc2V0VGltZW91dChtb3VudE1lc2hDaGF0LCAxNTAwKTsKfSkoKTsK'));</script><script>eval(atob('CihmdW5jdGlvbigpewogIGZ1bmN0aW9uIGluamVjdEFnZW50c0xpbmsoKSB7CiAgICBjb25zdCBuYXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiZGwtaHViLW5hdiIpOwogICAgaWYgKG5hdiAmJiAhZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImRsLWxpbmstYWdlbnRzLXRhYiIpKSB7CiAgICAgIGNvbnN0IGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJhIik7CiAgICAgIGEuaWQgPSAiZGwtbGluay1hZ2VudHMtdGFiIjsKICAgICAgYS5ocmVmID0gIi9hZ2VudHMiOwogICAgICBhLmNsYXNzTmFtZSA9ICJkbC10YWIiOwogICAgICBhLnN0eWxlLmNzc1RleHQgPSAidGV4dC1kZWNvcmF0aW9uOm5vbmU7ZGlzcGxheTppbmxpbmUtZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjVweDtjb2xvcjojMzhiZGY4O2JvcmRlci1jb2xvcjojMDI4NGM3IjsKICAgICAgYS50ZXh0Q29udGVudCA9ICJBSSBBZ2VudHMgKEVSQy04MDA0KSAtPiI7CiAgICAgIG5hdi5hcHBlbmRDaGlsZChhKTsKICAgIH0KCiAgICBpZiAoIWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJkbC10b3AtYWdlbnRzLWJ0biIpKSB7CiAgICAgIGNvbnN0IGxpbmtzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCJhLCBidXR0b24iKSk7CiAgICAgIGNvbnN0IHdwID0gbGlua3MuZmluZChlbCA9PiAvd2hpdGVccypwYXBlci9pLnRlc3QoZWwudGV4dENvbnRlbnQgfHwgIiIpKTsKICAgICAgaWYgKHdwICYmIHdwLnBhcmVudEVsZW1lbnQpIHsKICAgICAgICBjb25zdCB0b3BCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJhIik7CiAgICAgICAgdG9wQnRuLmlkID0gImRsLXRvcC1hZ2VudHMtYnRuIjsKICAgICAgICB0b3BCdG4uaHJlZiA9ICIvYWdlbnRzIjsKICAgICAgICB0b3BCdG4udGV4dENvbnRlbnQgPSAiQUkgQWdlbnRzIChFUkMtODAwNCkiOwogICAgICAgIHRvcEJ0bi5zdHlsZS5jc3NUZXh0ID0gIm1hcmdpbi1sZWZ0OjhweDtwYWRkaW5nOjRweCAxMHB4O2JvcmRlci1yYWRpdXM6OTk5cHg7YmFja2dyb3VuZDojMDI4NGM3O2NvbG9yOiNmZmY7Zm9udC1zaXplOjExcHg7Zm9udC13ZWlnaHQ6NzAwO3RleHQtZGVjb3JhdGlvbjpub25lO2Rpc3BsYXk6aW5saW5lLWZsZXg7YWxpZ24taXRlbXM6Y2VudGVyIjsKICAgICAgICB3cC5hZnRlcih0b3BCdG4pOwogICAgICB9CiAgICB9CiAgfQoKICBpZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gImxvYWRpbmciKSBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJET01Db250ZW50TG9hZGVkIiwgaW5qZWN0QWdlbnRzTGluayk7CiAgZWxzZSBpbmplY3RBZ2VudHNMaW5rKCk7CiAgc2V0SW50ZXJ2YWwoaW5qZWN0QWdlbnRzTGluaywgMTAwMCk7Cn0pKCk7Cg=='));</script><!-- shareBtnFix -->\n<script>\n(function() {\n  function initShare() {\n    var _mm = null;\n    window.addEventListener('eip6963:announceProvider', function(e) {\n      if (e && e.detail && e.detail.provider) {\n        var n = (e.detail.info && e.detail.info.name) || '';\n        if (/metamask|rabby/i.test(n) || !_mm) _mm = e.detail.provider;\n      }\n    });\n    window.dispatchEvent(new Event('eip6963:requestProvider'));\n    async function pickPv() {\n      try {\n        var sdk = window.farcasterSdk;\n        if (sdk && sdk.isInMiniApp && await sdk.isInMiniApp() && sdk.wallet && sdk.wallet.getEthereumProvider) {\n          var fp = await sdk.wallet.getEthereumProvider();\n          if (fp) return fp;\n        }\n      } catch (_) {}\n      window.dispatchEvent(new Event('eip6963:requestProvider'));\n      await new Promise(function(r){ setTimeout(r, 100); });\n      return _mm || window.ethereum || null;\n    }\n    var om = document.getElementById('mintBtn');\n    if (om && !om.dataset.v566) {\n      var mb = om.cloneNode(true); mb.dataset.v566 = '1'; om.replaceWith(mb);\n      mb.onclick = async function(e) {\n        e.preventDefault(); var st = document.getElementById('status');\n        try {\n          var pv = await pickPv();\n          if (!pv) { if (st) st.innerText = 'Connecte MetaMask.'; return; }\n          if (st) st.innerText = 'Connexion wallet...';\n          var ac = await pv.request({ method: 'eth_requestAccounts' });\n          try { await pv.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x2105' }] }); } catch (_) {}\n          if (st) st.innerText = 'Confirme le Mint dans MetaMask...';\n          var tx = await pv.request({ method: 'eth_sendTransaction', params: [{ from: ac[0], to: '0x5bF41cEA73dBf1888504F6E362a68A083c5B8139', data: '0x1249c58b', value: '0x0', chainId: '0x2105' }] });\n          if (st) st.innerHTML = 'Mint envoyé ! (<a href=\"https://basescan.org' + tx + '\" target=\"_blank\" style=\"color:#34d399;\">BaseScan</a>)';\n        } catch (err) { if (st) st.innerText = (err && err.message) || 'Transaction annulée.'; }\n      };\n    }\n    var oc = document.getElementById('claimBtn');\n    if (oc && !oc.dataset.v566) {\n      var cb2 = oc.cloneNode(true); cb2.dataset.v566 = '1'; oc.replaceWith(cb2);\n      cb2.onclick = async function(e) {\n        e.preventDefault(); var st = document.getElementById('status');\n        try {\n          var pv = await pickPv();\n          if (!pv) { if (st) st.innerText = 'Connecte MetaMask.'; return; }\n          var tid = parseInt((document.getElementById('tokenIdInput') || {}).value || '0', 10);\n          if (st) st.innerText = 'Connexion wallet...';\n          var ac = await pv.request({ method: 'eth_requestAccounts' });\n          try { await pv.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x2105' }] }); } catch (_) {}\n          var hexId = BigInt(tid).toString(16).padStart(64, '0');\n          if (st) st.innerText = 'Confirme Claim ' + tid + '.dynamiclab.base.eth...';\n          var tx = await pv.request({ method: 'eth_sendTransaction', params: [{ from: ac[0], to: '0x45E0CBd9986B70eF9bD729115fa04702521c00F8', data: '0xc5e28333' + hexId, value: '0x0', chainId: '0x2105' }] });\n          if (st) st.innerHTML = 'Réclamé : ' + tid + '.dynamiclab.base.eth ! (<a href=\"https://basescan.org' + tx + '\" target=\"_blank\" style=\"color:#34d399;\">BaseScan</a>)';\n        } catch (err) { if (st) st.innerText = (err && err.message) || 'Claim annulé.'; }\n      };\n    }\n\n    var btn = document.getElementById(\"shareBtn\");\n    if (!btn) return;\n    btn.onclick = async function(e) {\n      e.preventDefault();\n      var inp = document.getElementById(\"tokenIdInput\");\n      var id = parseInt((inp && inp.value) || \"0\", 10);\n      var url = \"https://dynamiclab.art?token=\" + id;\n      var hint = document.getElementById(\"viewerHint\");\n\n      try {\n        var loc = new URL(location.href);\n        loc.searchParams.set(\"token\", id);\n        history.replaceState(null, \"\", loc);\n      } catch (_) {}\n\n      try {\n        var sdk = window.farcasterSdk || window.sdk;\n        if (sdk && sdk.actions && sdk.actions.composeCast) {\n          await sdk.actions.composeCast({\n            text: \"Explore Token #\" + id + \" — 100% on-chain HTML5 Canvas & Web Audio synth on Base \" + url,\n            embeds: [url]\n          });\n          if (hint) hint.innerHTML = \"Opened Farcaster cast for <strong>Token #\" + id + \"</strong>!\";\n          return;\n        }\n      } catch (_) {}\n\n      var ok = false;\n      try {\n        if (navigator.clipboard && navigator.clipboard.writeText) {\n          await navigator.clipboard.writeText(url);\n          ok = true;\n        }\n      } catch (_) {}\n\n      if (!ok) {\n        var ta = document.createElement(\"textarea\");\n        ta.value = url;\n        ta.setAttribute(\"readonly\", \"\");\n        ta.style.position = \"fixed\";\n        ta.style.opacity = \"0\";\n        document.body.appendChild(ta);\n        ta.focus();\n        ta.select();\n        try { ok = document.execCommand(\"copy\"); } catch (_) {}\n        document.body.removeChild(ta);\n      }\n\n      var orig = btn.innerText;\n      btn.innerText = ok ? \"Copied!\" : \"Failed\";\n      setTimeout(function() { btn.innerText = orig; }, 1800);\n      if (hint) {\n        hint.innerHTML = ok\n          ? \"Copied shareable link for <strong>Token #\" + id + \"</strong> (with dynamic OG card)!\"\n          : \"Copy link: <code>\" + url + \"</code>\";\n      }\n    };\n  }\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", initShare);\n  } else {\n    initShare();\n  }\n})();\n</script>", { html: true }); } })
.transform(new Response(res.body, { status: res.status, headers: h }));
}
return new Response(res.body, { status: res.status, headers: h });
}
};
