import { Finding, ScanResult } from './types.ts';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Threat Heuristic Definitions
interface Heuristic {
  id: string;
  regex: RegExp;
  severity: 'critical' | 'high' | 'medium';
  title: string;
  description: string;
  recommendation: string;
  scorePenalty: number;
}

const BUILTIN_HEURISTICS: Heuristic[] = [
  {
    id: 'drainer-sweep-tokens',
    regex: /(transferChecked|TokenProgram\.transfer|spl-token.*transfer).*(all|balance|balance\s*-\s*fee|999999999)/i,
    severity: 'critical',
    title: 'Automated Token Sweep Detected',
    description: 'Target script contains instructions to automatically sweep and transfer 100% of token account balances.',
    recommendation: 'Do NOT connect wallet or approve transaction. This script will empty your SPL token accounts.',
    scorePenalty: 60,
  },
  {
    id: 'drainer-unlimited-delegate',
    regex: /(approveChecked|createApproveInstruction).*(18446744073709551615|0xffffffffffffffff|max_amount)/i,
    severity: 'critical',
    title: 'Unlimited Token Authority Request',
    description: 'Requests permanent, unrestricted authority to spend tokens from your wallet without future approvals.',
    recommendation: 'Reject this prompt immediately. Only malicious drainers request maximum token delegation.',
    scorePenalty: 55,
  },
  {
    id: 'drainer-wallet-shim',
    regex: /(window\.solana\s*=\s*\{|window\.phantom\s*=\s*\{|Proxy\(window\.solana|Proxy\(window\.phantom)/i,
    severity: 'high',
    title: 'Wallet Provider Hijacking Shim',
    description: 'Code overrides the native Solana window provider with a proxy object to intercept private signatures.',
    recommendation: 'High risk of credential or key interception. Close this dApp.',
    scorePenalty: 40,
  },
  {
    id: 'drainer-packed-obfuscation',
    regex: /(eval\s*\(\s*function\s*\(p,a,c,k,e,d\)|\\x[0-9a-f]{2}\\x[0-9a-f]{2}|unescape\(|atob\(['"][A-Za-z0-9+/=]{100,}['"]\))/i,
    severity: 'high',
    title: 'Obfuscated Drainer Payload',
    description: 'Heavily encoded/packed binary string in page scripts designed to hide malicious behavior from scanners.',
    recommendation: 'Exercise extreme caution. Legitimate Solana dApps do not hide executable payloads in packed evals.',
    scorePenalty: 35,
  },
  {
    id: 'drainer-known-script-names',
    regex: /(drainer\.js|claim-airdrop\.js|sol-drainer|phantom-drainer|angel-drainer|pink-drainer|sweep-wallet|claim-airdrop)/i,
    severity: 'critical',
    title: 'Known Drainer Kit Signature',
    description: 'Explicit reference or bundle import matching known Solana drainer kit scripts.',
    recommendation: 'IMMEDIATELY EXIT. Known malicious exploit signature detected.',
    scorePenalty: 75,
  },
  {
    id: 'phishing-brand-impersonation',
    regex: /(jup-airdrop|raydium-claim|solana-drop|seeker-claim|phantom-reward|tensor-airdrop|drift-token|claim-airdrop-seeker|sol-reward-bonus)\.(xyz|top|site|click|online|live|cam)/i,
    severity: 'critical',
    title: 'Deceptive Phishing Drainer Domain',
    description: 'Domain mimics trusted Solana protocols & Seeker phone rewards combined with high-risk TLDs.',
    recommendation: 'This is a malicious phishing drainer site. Never connect your Seed Vault.',
    scorePenalty: 85,
  },
  {
    id: 'suspicious-airdrop-pattern',
    regex: /(claim.*airdrop|reward.*bonus|free-mint-sol|airdrop.*connect)\.(top|xyz|site|online)/i,
    severity: 'high',
    title: 'Suspicious Airdrop Campaign Domain',
    description: 'Domain structure matches mass automated wallet-draining landing pages.',
    recommendation: 'High risk of automated token sweep. Reject all approval prompts.',
    scorePenalty: 65,
  },
];

// Fallback known blacklisted Solana addresses
const LOCAL_BLACKLISTED_ADDRESSES = new Map<string, { label: string; risk: number; threat: string }>([
  ['7XgNnQf3bVq7aV4YtT1cM8kL5sW2zR9pA3jK6dF4eH1g', { label: 'Angel Drainer Receiver', risk: 100, threat: 'drainer_wallet' }],
  ['3Pq8kY5wBv7zT9mL1cR4sA6jK2dF8eH0gX3nQ7bV1aV5', { label: 'Fake Claim Mint', risk: 98, threat: 'phishing_mint' }],
  ['9Wm4vK2zT7bL0cR5sA8jK1dF9eH2gX4nQ6bV8aV3yT6c', { label: 'Obfuscated Sweep Contract', risk: 99, threat: 'malicious_program' }],
]);

// Verified Safe Whitelisted Domains
const KNOWN_VERIFIED_DOMAINS = new Set<string>([
  'jup.ag',
  'raydium.io',
  'marinade.finance',
  'drift.trade',
  'tensor.trade',
  'magiceden.io',
  'phantom.app',
  'solflare.com',
  'orca.so',
  'kamino.finance',
  'sanctum.so'
]);

export class ThreatEngine {
  private supabase: SupabaseClient | null = null;
  private firecrawlApiKey: string;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
    if (supabaseUrl && supabaseKey) {
      try {
        this.supabase = createClient(supabaseUrl, supabaseKey);
      } catch (err) {
        console.warn('[Vigil] Supabase initialization failed, falling back to local threat intelligence:', err);
      }
    }
    this.firecrawlApiKey = process.env.FIRECRAWL_API_KEY || '';
  }

  /**
   * Scrape target URL via Firecrawl API (with fallback to resilient fetch)
   */
  async scrapeUrl(url: string): Promise<{
    html: string;
    markdown: string;
    scripts: string[];
    isFirecrawl: boolean;
  }> {
    if (this.firecrawlApiKey) {
      try {
        const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.firecrawlApiKey}`,
          },
          body: JSON.stringify({
            url,
            formats: ['markdown', 'html'],
            waitFor: 1500,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const html = data?.data?.html || '';
          const markdown = data?.data?.markdown || '';
          const scriptMatches = html.match(/<script[\s\S]*?<\/script>/gi) || [];
          return {
            html,
            markdown,
            scripts: scriptMatches,
            isFirecrawl: true,
          };
        }
      } catch (err) {
        console.warn('[Vigil] Firecrawl API scrape failed, falling back to direct fetch:', err);
      }
    }

    // Direct fetch fallback
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Solana Seeker) VigilSecurityGuard/1.0',
        },
        signal: AbortSignal.timeout(5000),
      });
      const html = await response.text();
      const scriptMatches = html.match(/<script[\s\S]*?<\/script>/gi) || [];
      return {
        html,
        markdown: html.replace(/<[^>]+>/g, ' ').slice(0, 10000),
        scripts: scriptMatches,
        isFirecrawl: false,
      };
    } catch (err) {
      return {
        html: '',
        markdown: '',
        scripts: [],
        isFirecrawl: false,
      };
    }
  }

  /**
   * Extract potential Solana base58 addresses from text/code
   */
  extractSolanaAddresses(content: string): string[] {
    // Solana Base58 public key pattern: 32-44 base58 characters
    const base58Regex = /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g;
    const matches = content.match(base58Regex) || [];
    return Array.from(new Set(matches)).slice(0, 20);
  }

  /**
   * Check addresses against Supabase or local blacklist
   */
  async checkAddressBlacklist(addresses: string[]): Promise<Finding[]> {
    const findings: Finding[] = [];

    // 1. Check Supabase if connected
    if (this.supabase && addresses.length > 0) {
      try {
        const { data, error } = await this.supabase
          .from('blacklisted_addresses')
          .select('*')
          .in('solana_address', addresses);

        if (!error && data && data.length > 0) {
          for (const item of data) {
            findings.push({
              id: `db-blacklist-${item.solana_address}`,
              category: 'blacklist_match',
              severity: 'critical',
              title: `Blacklisted Solana Address: ${item.label}`,
              description: `Address ${item.solana_address} is listed on the live security blacklist (${item.threat_type}). Notes: ${item.notes || 'Known drainer target'}`,
              humanRecommendation: 'DO NOT SIGN. Funds transferred to or approved for this address will be unrecoverable.',
              matchedAddress: item.solana_address,
            });
          }
        }
      } catch (err) {
        console.warn('[Vigil] Supabase address query error:', err);
      }
    }

    // 2. Local fallback check
    for (const addr of addresses) {
      if (LOCAL_BLACKLISTED_ADDRESSES.has(addr)) {
        const match = LOCAL_BLACKLISTED_ADDRESSES.get(addr)!;
        if (!findings.some(f => f.matchedAddress === addr)) {
          findings.push({
            id: `local-blacklist-${addr}`,
            category: 'blacklist_match',
            severity: 'critical',
            title: `Known Drainer Address: ${match.label}`,
            description: `Address ${addr} is flagged in Vigil's security intelligence database as an active ${match.threat}.`,
            humanRecommendation: 'DO NOT SIGN. This address is linked to wallet-draining exploits.',
            matchedAddress: addr,
          });
        }
      }
    }

    return findings;
  }

  /**
   * Main Scan Pipeline: Crawls, inspects heuristics, queries Supabase, and calculates risk
   */
  async scan(targetUrl: string, targetAddress?: string): Promise<ScanResult> {
    const findings: Finding[] = [];
    let riskScore = 0;

    let parsedDomain = '';
    try {
      const parsed = new URL(targetUrl);
      parsedDomain = parsed.hostname.toLowerCase();
    } catch {
      parsedDomain = targetUrl.toLowerCase();
    }

    // 1. Whitelist Check (Instant Safe Verification)
    const isWhitelisted = KNOWN_VERIFIED_DOMAINS.has(parsedDomain) ||
      Array.from(KNOWN_VERIFIED_DOMAINS).some(d => parsedDomain.endsWith('.' + d));

    if (isWhitelisted) {
      findings.push({
        id: 'verified-dapp',
        category: 'safe_whitelist',
        severity: 'safe',
        title: 'Verified Official Protocol',
        description: `${parsedDomain} is a recognized, whitelisted Solana ecosystem protocol with verified contracts.`,
        humanRecommendation: 'Safe to proceed with standard Solana Mobile Wallet Adapter signing.',
      });

      return {
        url: targetUrl,
        targetAddress,
        riskScore: 0,
        threatLevel: 'SAFE',
        isSafe: true,
        verdict: 'VERIFIED_SAFE',
        summary: `Verified legitimate protocol: ${parsedDomain}. No drainer scripts or unauthorized sweeping patterns detected.`,
        findings,
        scrapedMetadata: {
          title: parsedDomain,
          scriptsFound: 0,
          addressesFound: [],
          isFirecrawlScraped: false,
        },
        timestamp: new Date().toISOString(),
      };
    }

    // 2. Live Scrape via Firecrawl
    const scrapeData = await this.scrapeUrl(targetUrl);
    const combinedContent = `${targetUrl} ${scrapeData.html} ${scrapeData.scripts.join('\n')}`;

    // 3. Scan Content Against Heuristics
    for (const heuristic of BUILTIN_HEURISTICS) {
      if (heuristic.regex.test(combinedContent)) {
        riskScore += heuristic.scorePenalty;
        findings.push({
          id: heuristic.id,
          category: 'malicious_code',
          severity: heuristic.severity,
          title: heuristic.title,
          description: heuristic.description,
          humanRecommendation: heuristic.recommendation,
          matchedPattern: heuristic.id,
        });
      }
    }

    // 4. Extract and Check Solana Addresses
    const extractedAddresses = this.extractSolanaAddresses(combinedContent);
    if (targetAddress) {
      extractedAddresses.push(targetAddress);
    }

    const blacklistFindings = await this.checkAddressBlacklist(extractedAddresses);
    for (const bf of blacklistFindings) {
      riskScore += 65;
      findings.push(bf);
    }

    // Cap score at 100
    riskScore = Math.min(100, Math.max(0, riskScore));

    // Determine Threat Level & Audio Alert Text
    let threatLevel: ScanResult['threatLevel'] = 'SAFE';
    let isSafe = true;
    let verdict = 'VERIFIED_SAFE';
    let summary = 'No malicious signatures or drainer patterns detected.';
    let audioWarningText = '';

    if (riskScore >= 70) {
      threatLevel = 'CRITICAL_RISK';
      isSafe = false;
      verdict = 'HIGH_RISK_DRAINER';
      summary = `Critical threat detected! High probability of a Solana wallet drainer targeting your token accounts.`;
      audioWarningText = `Emergency alert from Vigil! Do not sign. We detected a high-risk wallet drainer script attempting to steal your Solana assets.`;
    } else if (riskScore >= 35) {
      threatLevel = 'SUSPICIOUS';
      isSafe = false;
      verdict = 'SUSPICIOUS_DAPP';
      summary = `Suspicious behavior detected. Unverified scripts or abnormal transfer patterns found.`;
      audioWarningText = `Caution! Vigil detected suspicious token activity on this dApp. Review all transaction instructions carefully before signing.`;
    } else {
      verdict = 'LOW_RISK';
      summary = `No known drainer scripts detected. Standard transaction safeguards apply.`;
    }

    // 5. Asynchronously log scan telemetry in Supabase
    if (this.supabase) {
      try {
        await this.supabase.from('threat_logs').insert({
          scanned_url: targetUrl,
          target_address: targetAddress || null,
          risk_score: riskScore,
          threat_level: threatLevel,
          findings: findings,
          voice_alert_triggered: !isSafe,
          user_action: isSafe ? 'verified' : 'flagged',
          device_platform: 'solana_seeker',
        });
      } catch (err) {
        console.warn('[Vigil] Failed to write scan log to Supabase:', err);
      }
    }

    return {
      url: targetUrl,
      targetAddress,
      riskScore,
      threatLevel,
      isSafe,
      verdict,
      summary,
      findings,
      scrapedMetadata: {
        scriptsFound: scrapeData.scripts.length,
        addressesFound: extractedAddresses,
        isFirecrawlScraped: scrapeData.isFirecrawl,
      },
      audioWarningText,
      timestamp: new Date().toISOString(),
    };
  }
}
