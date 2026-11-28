-- Supabase Schema for Vigil: Solana Mobile Security Engine
-- Target: Real-time threat blacklist, drainer signatures, and audit logs

-- 1. Threat Signatures Table
CREATE TABLE IF NOT EXISTS threat_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pattern_name TEXT NOT NULL,
  regex_pattern TEXT NOT NULL,
  threat_level TEXT NOT NULL CHECK (threat_level IN ('critical', 'high', 'medium', 'low')),
  exploit_type TEXT NOT NULL,
  description TEXT NOT NULL,
  human_warning TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Blacklisted Addresses Table (Solana Wallets & Contracts)
CREATE TABLE IF NOT EXISTS blacklisted_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solana_address TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  threat_type TEXT NOT NULL CHECK (threat_type IN ('drainer_wallet', 'phishing_mint', 'malicious_program', 'compromised_ata')),
  risk_score INT DEFAULT 95,
  reported_by TEXT DEFAULT 'community',
  verified_malicious BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Verified Safe dApps (Official Whitelist)
CREATE TABLE IF NOT EXISTS verified_dapps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  official_program_id TEXT,
  icon_url TEXT,
  safety_score INT DEFAULT 5,
  verified_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Threat & Audit Logs
CREATE TABLE IF NOT EXISTS threat_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scanned_url TEXT,
  target_address TEXT,
  risk_score INT NOT NULL,
  threat_level TEXT NOT NULL,
  findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  voice_alert_triggered BOOLEAN DEFAULT false,
  user_action TEXT DEFAULT 'scanned',
  device_platform TEXT DEFAULT 'solana_seeker',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE threat_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE blacklisted_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE verified_dapps ENABLE ROW LEVEL SECURITY;
ALTER TABLE threat_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Fast Mobile Checking
CREATE POLICY "Public Read Threat Signatures" ON threat_signatures FOR SELECT USING (true);
CREATE POLICY "Public Read Blacklist" ON blacklisted_addresses FOR SELECT USING (true);
CREATE POLICY "Public Read Verified dApps" ON verified_dapps FOR SELECT USING (true);
CREATE POLICY "Public Insert Threat Logs" ON threat_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Read Threat Logs" ON threat_logs FOR SELECT USING (true);

-- Seed Known Real Solana Drainer Signatures
INSERT INTO threat_signatures (pattern_name, regex_pattern, threat_level, exploit_type, description, human_warning)
VALUES 
  ('Token Account Sweep', 'transferChecked.*(all|balance)|closeAccount.*destination', 'critical', 'drainer_script', 'Attempts to transfer entire SPL balance and close user token accounts to attacker destination.', 'Critical! This dApp is attempting to sweep and steal all your token balances.'),
  ('Unlimited Delegate Approval', 'approveChecked.*(18446744073709551615|0xffffffffffffffff)|setAuthority.*Delegate', 'critical', 'unlimited_approval', 'Grants unlimited delegate authority over your wallet token accounts.', 'Severe Risk! This site is asking for unlimited authority to transfer your funds anytime.'),
  ('Fake Solana Provider Hook', 'window\.solana\s*=\s*\{|new\s+Proxy\(window\.phantom', 'high', 'fake_wallet_shim', 'Intercepts and hijacks native Solana wallet objects to inject malicious transaction payloads.', 'High Risk! Detected a fake wallet interception script designed to capture private keys.'),
  ('Obfuscated Payload Eval', 'eval\(function\(p,a,c,k,e,d\)|\\x[0-9a-f]{2}\\x[0-9a-f]{2}', 'high', 'obfuscated_code', 'Hidden packed JavaScript payload commonly used by drainer kits to hide theft instructions.', 'Suspicious! Code contains heavily obfuscated scripts commonly found in drainer kits.'),
  ('Airdrop Claim Drainer Hook', 'claim-airdrop\.js|drainer\.js|sol-drainer|phantom-bypass', 'critical', 'known_drainer_kit', 'Direct reference to recognized automated drainer scripts.', 'Emergency Alert! Recognized signature of a known Solana wallet drainer kit.')
ON CONFLICT DO NOTHING;

-- Seed Verified Legitimate Solana dApps
INSERT INTO verified_dapps (domain, name, category, official_program_id, icon_url)
VALUES 
  ('jup.ag', 'Jupiter Exchange', 'DEX Aggregator', 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4', 'https://jup.ag/favicon.ico'),
  ('raydium.io', 'Raydium', 'AMM / DEX', '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8', 'https://raydium.io/favicon.ico'),
  ('marinade.finance', 'Marinade Finance', 'Liquid Staking', 'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD', 'https://marinade.finance/favicon.ico'),
  ('drift.trade', 'Drift Protocol', 'Perpetuals DEX', 'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH', 'https://drift.trade/favicon.ico'),
  ('tensor.trade', 'Tensor', 'NFT Marketplace', 'TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdUodwb', 'https://tensor.trade/favicon.ico'),
  ('magiceden.io', 'Magic Eden', 'Marketplace', 'M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K', 'https://magiceden.io/favicon.ico'),
  ('phantom.app', 'Phantom', 'Wallet', 'Phan1omOfficialPublicReferenceKeyPlaceholder', 'https://phantom.app/favicon.ico')
ON CONFLICT DO NOTHING;

-- Seed Sample High-Threat Blacklisted Addresses
INSERT INTO blacklisted_addresses (solana_address, label, threat_type, risk_score, notes)
VALUES 
  ('7XgNnQf3bVq7aV4YtT1cM8kL5sW2zR9pA3jK6dF4eH1g', 'Angel Drainer Receiver Wallet', 'drainer_wallet', 100, 'Identified in widespread Twitter airdrop scam campaigns sweeping SOL and USDC.'),
  ('3Pq8kY5wBv7zT9mL1cR4sA6jK2dF8eH0gX3nQ7bV1aV5', 'Fake Phantom Token Mint Drainer', 'phishing_mint', 98, 'Disguised fake claim mint that triggers token transfer approvals on connect.'),
  ('9Wm4vK2zT7bL0cR5sA8jK1dF9eH2gX4nQ6bV8aV3yT6c', 'Obfuscated Sweep Contract', 'malicious_program', 99, 'Unauthorized automated ATA token burner program.')
ON CONFLICT DO NOTHING;
