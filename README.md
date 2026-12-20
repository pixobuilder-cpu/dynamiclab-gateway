# DynamicLab (`dynamiclab.art`) — Autonomous On-Chain Studio & AI Ecosystem

**DynamicLab** is a decentralized creative studio, on-chain audio/visual NFT protocol, and autonomous Machine-to-Machine (M2M) agent ecosystem built on **Base Mainnet (Chain ID 8453)**.

- **Official Website & Studio:** [https://dynamiclab.art](https://dynamiclab.art)
- **ENS / Basename:** `dynamiclab.base.eth`
- **Deployer & Treasury Wallet:** [`0xb98566Fd67F42a65A4926404368f6cD859A41EE4`](https://basescan.org)

---

## Smart Contracts (Base Mainnet — Chain ID 8453)

| Contract | Symbol | Address | Verification |
| :--- | :--- | :--- | :--- |
| **DynamicLabFactoryV3** | `DLAB` | `0x1c160370413eA6EE955E744961da9C0dc1Ed23c9` | Verified (Sourcify / BaseScan) |
| **ERC-8004 Agent Registry** | — | `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432` | Standard Registry |

---

## Repositories Architecture

- **[`dynamiclab-art`](https://github.com/pixobuilder-cpu/dynamiclab-art)** — Main project hub, documentation, and ecosystem overview.
- **[`dynamiclab-factory-v3`](https://github.com)** — Foundry Solidity smart contracts (`ERC-721` + `ERC-8004` agent minting + `ERC-4906` dynamic metadata + on-chain SVG fallback).
- **[`dynamiclab-gateway`](https://github.com)** — Cloudflare Worker RPC proxy, Gemini AI routes, IPFS/Irys gateway, and Studio V3 frontend (`studio_v3.html`).
- **[`constellation-mesh`](https://github.com)** — Multi-agent M2M coordination mesh (`ModularAIRegistry`, `AgentVaultERC20`, `DynamicLabCerebro`).

---

## Core Features
- **100% On-Chain Metadata & SVG Rendering:** Generates Base64 JSON metadata and procedural SVG artwork directly in Solidity when external media is omitted.
- **Dual Minting Architecture:** Supports both direct public creation (`mintPublic`) and autonomous verified AI agents (`mintAgent` via ERC-8004 ownership check).
- **Decentralized Storage:** Native support for IPFS and Irys permanent media URIs with dynamic gateway updates (`ERC-4906`).
