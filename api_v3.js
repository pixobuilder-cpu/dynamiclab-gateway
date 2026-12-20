const u = new URL(request.url);
const p = u.pathname;
if (p === "/api/upload-media") {
if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
try {
const formData = await request.formData();
const file = formData.get("file");
const provider = formData.get("provider") || "ipfs";
if (!file) return new Response(JSON.stringify({ error: "Aucun fichier fourni" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
if (provider === "ipfs") {
if (!env.PINATA_JWT) throw new Error("PINATA_JWT non configure");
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
if (!pinataRes.ok) throw new Error(pinataData.error?.details || "Erreur upload Pinata");
const gwUrl = "https://amethyst-rainy-gopher-739." + "mypinata.cloud/ipfs/" + pinataData.IpfsHash;
return new Response(JSON.stringify({
ok: true,
provider: "ipfs",
cid: pinataData.IpfsHash,
gatewayUrl: gwUrl
}), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
}
return new Response(JSON.stringify({ error: "Provider non supporte" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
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
if (!tokenId) return new Response(JSON.stringify({ error: "tokenId requis" }), { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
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
