const ORIGIN = atob("aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6LzdXcFdEZ3phbUE1TENoaldjUHduckF1ZGVpWTJ5cGZVU2FFR2RDelhjaG4=");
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
if (p === "/whitepaper") {
      const wpUrl = atob("aHR0cHM6Ly9nYXRld2F5LmlyeXMueHl6L0FzcWhaYXBVWERET3A1UHFkRURydWlZczlEd2NrSGhDVlZkaVVja3lFUTk2");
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
.on("body", { element(el) { el.append("<!-- shareBtnFix -->\n<script>\n(function() {\n  function initShare() {\n    var btn = document.getElementById(\"shareBtn\");\n    if (!btn) return;\n    btn.onclick = async function(e) {\n      e.preventDefault();\n      var inp = document.getElementById(\"tokenIdInput\");\n      var id = parseInt((inp && inp.value) || \"0\", 10);\n      var url = \"https://dynamiclab.art?token=\" + id;\n      var hint = document.getElementById(\"viewerHint\");\n\n      try {\n        var loc = new URL(location.href);\n        loc.searchParams.set(\"token\", id);\n        history.replaceState(null, \"\", loc);\n      } catch (_) {}\n\n      try {\n        var sdk = window.farcasterSdk || window.sdk;\n        if (sdk && sdk.actions && sdk.actions.composeCast) {\n          await sdk.actions.composeCast({\n            text: \"Explore Token #\" + id + \" — 100% on-chain HTML5 Canvas & Web Audio synth on Base \" + url,\n            embeds: [url]\n          });\n          if (hint) hint.innerHTML = \"Opened Farcaster cast for <strong>Token #\" + id + \"</strong>!\";\n          return;\n        }\n      } catch (_) {}\n\n      var ok = false;\n      try {\n        if (navigator.clipboard && navigator.clipboard.writeText) {\n          await navigator.clipboard.writeText(url);\n          ok = true;\n        }\n      } catch (_) {}\n\n      if (!ok) {\n        var ta = document.createElement(\"textarea\");\n        ta.value = url;\n        ta.setAttribute(\"readonly\", \"\");\n        ta.style.position = \"fixed\";\n        ta.style.opacity = \"0\";\n        document.body.appendChild(ta);\n        ta.focus();\n        ta.select();\n        try { ok = document.execCommand(\"copy\"); } catch (_) {}\n        document.body.removeChild(ta);\n      }\n\n      var orig = btn.innerText;\n      btn.innerText = ok ? \"Copied!\" : \"Failed\";\n      setTimeout(function() { btn.innerText = orig; }, 1800);\n      if (hint) {\n        hint.innerHTML = ok\n          ? \"Copied shareable link for <strong>Token #\" + id + \"</strong> (with dynamic OG card)!\"\n          : \"Copy link: <code>\" + url + \"</code>\";\n      }\n    };\n  }\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", initShare);\n  } else {\n    initShare();\n  }\n})();\n</script>", { html: true }); } })
.transform(new Response(res.body, { status: res.status, headers: h }));
}
return new Response(res.body, { status: res.status, headers: h });
}
};
