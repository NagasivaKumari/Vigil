# 📱 Solana Mobile (Seeker) — Vigil Submission Guide

## Overview
**Vigil** is submitted for the **Solana Mobile (Seeker)** and **ElevenLabs** tracks at the Dev3Pack Hackathon.
It is an autonomous on-device security guard built directly on the **Solana Mobile Stack (SMS)** to protect users against mobile blind-signing fatigue and token drainers.

---

## 🔒 Why Vigil Wins the Seeker Hardware Track

1. **Hardware Enclave Protection (Seed Vault)**:
   - On the Solana Seeker phone, the **Seed Vault** holds private keys inside a secure hardware enclave.
   - However, if a user blindly approves a transaction, the Seed Vault has no choice but to sign the malicious instructions.
   - **Vigil acts as the Cognitive Firewall before the Seed Vault**: It inspects dApp AST scripts via Firecrawl and Supabase threat blacklists. If a threat is found, Vigil **hard-locks the MWA intent**, cutting off the exploit before the Seed Vault prompt is ever displayed!

2. **Autonomous ElevenLabs Voice Intervention**:
   - Mobile screens suffer from "banner blindness" — users dismiss popups with their thumb.
   - Vigil triggers dynamic, authoritative verbal alarms through the phone speaker, physically interrupting the user's signing autopilot.

3. **In-App Shielded dApp Browser**:
   - Seeker users can browse any Solana dApp (Jupiter, Raydium, Pump.fun, Magic Eden) inside Vigil's shielded sandbox.
   - A real-time Vigil Guard HUD monitors every `window.solana` injection attempt in the background.

---

## 🛠️ Solana Mobile Architecture

```
  [ Seeker Phone User ]
          │
          ▼
  ┌────────────────────────────────┐
  │  Vigil Mobile App (Android)   │
  │  • Shielded Mobile Browser     │
  │  • Real-time AST Interceptor   │
  └───────┬────────────────┬───────┘
          │                │
  [ Threat Scrape ]   [ Threat Match ]
          ▼                ▼
     Firecrawl         Supabase
          │                │
          └───────┬────────┘
                  ▼
  ┌────────────────────────────────┐
  │     Threat Evaluation Layer    │
  └───────┬────────────────┬───────┘
          │                │
    [ High Risk ]     [ Verified Safe ]
          │                │
          ▼                ▼
   ElevenLabs Alarm    Solana Mobile Wallet Adapter (MWA)
   • Loud Audio Alert  • Calls `solana-wallet:` Intent
   • Hard-locks Sign   • Seed Vault Hardware Enclave
                       • On-Chain Execution
```

---

## 📦 Building the Android APK
The project includes a ready-to-build Android Capacitor layer configured with `com.vigil.solanamobile`:

```bash
# 1. Build the web distribution & sync to Android
pnpm run build:android

# 2. Build Debug APK
cd android
./gradlew assembleDebug

# Output APK path:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🏪 Solana dApp Store Manifest
The official metadata manifest is located in [`dapp-store/dapp-store.json`](file:///d:/Vigil/dapp-store/dapp-store.json), adhering to Solana Mobile dApp publishing guidelines.
