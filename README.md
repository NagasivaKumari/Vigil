<div align="center">

# 🛡️ Vigil — Solana Mobile Security Guard
### Autonomous Neural Voice Intervention & Anti-Drainer Protection for Solana Mobile (Seeker)

[![Solana Mobile](https://img.shields.io/badge/Solana%20Mobile-Seeker%20Ready-9945FF?style=for-the-badge&logo=solana)](https://solanamobile.com/)
[![ElevenLabs](https://img.shields.io/badge/ElevenLabs-Voice%20Intervention-000000?style=for-the-badge)](https://elevenlabs.io/)
[![Firecrawl](https://img.shields.io/badge/Firecrawl-Live%20Crawler-FF4500?style=for-the-badge)](https://firecrawl.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Threat%20DB-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)

</div>

---

## 🎯 The Problem: Blind-Signing Fatigue on Mobile

Mobile Web3 users suffer from severe cognitive fatigue. When navigating decentralized applications (dApps) on mobile phones (such as the Solana Seeker), users routinely tap through approval screens on autopilot. Malicious actors exploit this with **stealth wallet drainers** that:
- Request unlimited SPL token delegate authorities (`0xffffffffffffffff`).
- Hide recursive `transferChecked` sweeps to burner wallets inside obfuscated script loops.
- Hijack wallet provider shims (`window.solana`, fake Phantom proxies).

**Text warnings on mobile screens fail** because users dismiss them without reading.

---

## ⚡ The Vigil Solution (Zero-Mock Architecture)

Vigil is the first mobile security guard that physically breaks autopilot blind-signing through **multimodal security**:

```
                       [ User on Solana Seeker Phone ]
                                     │
                     1. Enters dApp URL or Contract Address
                                     │
                                     ▼
                     ┌───────────────────────────────┐
                     │       Vigil Mobile Core       │
                     │  (Seeker MWA Screen & Enclave)│
                     └───────────────┬───────────────┘
                                     │
                     2. Scrape & Threat Inspection
                                     ▼
                     ┌───────────────────────────────┐
                     │      Vigil Threat Engine      │
                     └───────┬───────────────┬───────┘
                             │               │
     Live DOM & Script Crawl │               │ Threat Patterns & Blacklist
                             ▼               ▼
              ┌──────────────────────┐   ┌───────────────────────────┐
              │    Firecrawl API     │   │     Supabase Database     │
              │ • Live DOM extractor │   │ • `threat_signatures`     │
              │ • Script & AST crawl │   │ • `blacklisted_addresses` │
              │ • Obfuscation check  │   │ • `verified_dapps`        │
              └──────────────────────┘   │ • `threat_logs`           │
                                     │   └───────────────────────────┘
                                     ▼
               ┌───────────────────────────────────────────┐
               │           Decision & Safety Layer         │
               └─────────────┬───────────────────────┬─────┘
                             │                       │
               [ Threat Detected ]              [ Verified Safe ]
                             │                       │
                             ▼                       ▼
              ┌─────────────────────────────┐  ┌───────────────────────────┐
              │    ElevenLabs Voice Alert   │  │   Human-Readable Safety   │
              │  "Emergency Alert! Vigil    │  │   "Verified Safe" (0/100) │
              │   detected an unauthorized  │  │   Official Solana dApp    │
              │   token sweep script..."    │  └─────────────┬─────────────┘
              │                             │                │
              │  • Signing HARD-LOCKED      │                │ Approves
              │  • Physical audio reflex    │                ▼
              └─────────────────────────────┘  ┌───────────────────────────┐
                                               │  Solana Mobile Wallet     │
                                               │  Adapter (MWA Seed Vault) │
                                               │  • Safe on-chain execution│
                                               └───────────────────────────┘
```

1. **Firecrawl Live Scraping**: When a user connects to a dApp, Firecrawl extracts the live webpage HTML, linked JavaScript bundles, and AST calls to detect unverified transfer calls and obfuscated kits.
2. **Supabase Real-Time Threat DB**: Live database of known drainer signatures, attacker wallet addresses, and official protocol whitelists.
3. **Human Safety Layer**: No raw hex or confusing bytecode. Replaces blind approval prompts with high-contrast, human-readable safety cards.
4. **ElevenLabs Voice Intervention**: If a high-risk drainer is detected, Vigil immediately generates an urgent spoken verbal warning through the phone's speaker to snap the user out of distraction before they tap "Approve".
5. **Solana Mobile Wallet Adapter (MWA)**: Hard-locks the signing action on threat detection; grants clean, single-tap signing via the native Seeker Seed Vault enclave when verified safe.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js** (v18+) or **Bun** (v1.3+)
- **pnpm** (recommended) or **npm**

### 2. Installation
```bash
git clone https://github.com/your-username/vigil.git
cd vigil
pnpm install
```

### 3. Setup Environment Variables (Optional for Live API Keys)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your credentials:
```env
PORT=3001
FIRECRAWL_API_KEY=fc-...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=ey...
ELEVENLABS_API_KEY=xi-...
SOLANA_RPC_URL=https://api.devnet.solana.com
```
*(Note: Vigil includes complete offline heuristics and high-clarity Web Speech synthesis fallbacks so it runs immediately out-of-the-box even without keys configured!)*

### 4. Run Application
```bash
# Production server (Backend Engine + Mobile App UI on port 3001)
pnpm run start

# Or Vite Development mode
pnpm run dev
```

Open `http://localhost:3001` in your browser.

---

## 📱 Solana Seeker Phone Mode
The app includes a 1:1 **Solana Seeker Device Frame** toggle with status bar indicators, Seed Vault enclave pill, and tactile ergonomics, simulating the exact mobile experience on Seeker hardware.

### 1-Click Simulation Scenarios:
- 🚨 **Live Drainer Simulation**: Tests `https://claim-airdrop-seeker.top/claim` — triggers automated token sweep detection, locks the transaction button, and autoplays the ElevenLabs neural voice alarm.
- ⚠️ **Suspicious Mint**: Tests `https://sol-reward-bonus.site` — warns of unverified authority delegation.
- 🛡️ **Verified Safe**: Tests `https://jup.ag` or `https://raydium.io` — validates official protocol whitelist and enables safe MWA signing.

---

## 🏆 Hackathon Tracks Targeted
- **Solana Mobile Track**: Built ground-up for Solana Seeker phone, Seed Vault integration, and Mobile Wallet Adapter (MWA).
- **ElevenLabs Track**: Novel, life-saving application of real-time voice synthesis to disrupt human cognitive autopilot in financial security.
- **Supabase & Firecrawl**: Real-time distributed threat intelligence and live website AST inspection.

---

## 📄 License
MIT License. Open-source for the Solana ecosystem.
