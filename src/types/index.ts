export interface Finding {
  id: string;
  category: 'malicious_code' | 'blacklist_match' | 'impersonation' | 'suspicious_domain' | 'safe_whitelist';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'safe';
  title: string;
  description: string;
  humanRecommendation: string;
  matchedPattern?: string;
  matchedAddress?: string;
}

export interface ScanResult {
  url: string;
  targetAddress?: string;
  riskScore: number; // 0 to 100
  threatLevel: 'CRITICAL_RISK' | 'HIGH_RISK' | 'SUSPICIOUS' | 'SAFE';
  isSafe: boolean;
  verdict: string;
  summary: string;
  findings: Finding[];
  scrapedMetadata?: {
    title?: string;
    description?: string;
    scriptsFound: number;
    addressesFound: string[];
    isFirecrawlScraped: boolean;
  };
  audioWarningText?: string;
  timestamp: string;
}

export interface WalletState {
  connected: boolean;
  publicKey: string | null;
  walletName: string | null;
  balance: number;
  isSeekerSeedVault: boolean;
}

export interface AppSettings {
  elevenlabsApiKey: string;
  supabaseUrl: string;
  supabaseKey: string;
  firecrawlApiKey: string;
  rpcUrl: string;
  autoPlayVoice: boolean;
}
