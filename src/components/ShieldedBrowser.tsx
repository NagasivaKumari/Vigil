import React, { useState } from 'react';
import { 
  Globe, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  ArrowLeft, 
  RotateCw, 
  ExternalLink, 
  Smartphone, 
  Zap, 
  Flame, 
  AlertTriangle,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useVigil } from '../context/VigilContext';

interface dAppPreset {
  name: string;
  url: string;
  category: string;
  isSafe: boolean;
  actionText: string;
}

const BROWSER_BOOKMARKS: dAppPreset[] = [
  { name: 'Jupiter', url: 'https://jup.ag', category: 'DEX Aggregator', isSafe: true, actionText: 'Swap 1 SOL → 145 USDC' },
  { name: 'Raydium', url: 'https://raydium.io', category: 'AMM Protocol', isSafe: true, actionText: 'Deposit Liquidity' },
  { name: 'Pump.fun', url: 'https://pump.fun', category: 'Token Launchpad', isSafe: true, actionText: 'Buy 0.5 SOL Token' },
  { name: '🚨 Seeker Airdrop Scam', url: 'https://claim-airdrop-seeker.top/claim', category: 'Drainer Simulation', isSafe: false, actionText: 'Claim 500 $SOL Seeker Reward' },
];

export const ShieldedBrowser: React.FC = () => {
  const { runScan, scanResult, openMwaModal, triggerVoiceAlert } = useVigil();
  const [currentUrl, setCurrentUrl] = useState('https://jup.ag');
  const [urlInput, setUrlInput] = useState('https://jup.ag');
  const [dAppContentState, setDAppContentState] = useState<'jupiter' | 'raydium' | 'drainer'>('jupiter');
  const [interceptionTriggered, setInterceptionTriggered] = useState(false);

  const navigateTo = (url: string) => {
    setCurrentUrl(url);
    setUrlInput(url);
    setInterceptionTriggered(false);
    runScan(url);

    if (url.includes('claim') || url.includes('airdrop')) {
      setDAppContentState('drainer');
    } else if (url.includes('raydium')) {
      setDAppContentState('raydium');
    } else {
      setDAppContentState('jupiter');
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    let url = urlInput.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    navigateTo(url);
  };

  // User attempts to trigger a transaction in the simulated dApp
  const handleDAppAction = () => {
    const isThreat = !scanResult?.isSafe || currentUrl.includes('claim');

    if (isThreat) {
      // Vigil intercepts the call BEFORE Seed Vault can see it!
      setInterceptionTriggered(true);
      triggerVoiceAlert(
        'Vigil Shield Interception! We blocked an unauthorized token sweep from reaching your Seeker Seed Vault.'
      );
    } else {
      // Safe -> Opens MWA Seed Vault signing
      openMwaModal();
    }
  };

  const isSafe = scanResult?.isSafe ?? true;

  return (
    <div className="space-y-3">
      {/* Browser Controls / Address Bar */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-2 space-y-2 shadow-lg">
        <form onSubmit={handleUrlSubmit} className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigateTo('https://jup.ag')}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            title="Back to Jupiter"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800/80 focus-within:border-cyan-500/50">
            <Lock className={`w-3 h-3 ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`} />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
            />
          </div>

          <button
            type="button"
            onClick={() => navigateTo(currentUrl)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            title="Reload & Re-inspect"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Quick Bookmarks */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[10px] font-mono">
          {BROWSER_BOOKMARKS.map((bm) => (
            <button
              key={bm.url}
              onClick={() => navigateTo(bm.url)}
              className={`px-2.5 py-1 rounded-lg border whitespace-nowrap transition-all ${
                currentUrl === bm.url
                  ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-300 font-bold'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {bm.name}
            </button>
          ))}
        </div>
      </div>

      {/* Real-Time Vigil Guard HUD Pill */}
      <div className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 shadow-md transition-all duration-300 ${
        isSafe
          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
          : 'bg-rose-950/30 border-rose-500/50 text-rose-300 animate-alarm-pulse'
      }`}>
        <div className="flex items-center gap-2">
          {isSafe ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <div>
            <div className="text-[11px] font-mono font-bold flex items-center gap-1">
              <span>{isSafe ? 'VIGIL SHIELD ACTIVE — VERIFIED' : 'VIGIL INTERCEPTION ACTIVE — THREAT'}</span>
            </div>
            <div className="text-[9px] text-slate-400 font-mono">
              {isSafe 
                ? 'Seed Vault Enclave: Ready for safe signing' 
                : 'Seed Vault Enclave: HARD-LOCKED against drainer sweep'}
            </div>
          </div>
        </div>

        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
          isSafe 
            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
            : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
        }`}>
          {isSafe ? '0/100 RISK' : '100/100 RISK'}
        </span>
      </div>

      {/* Simulated Live dApp Screen Viewport */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden relative min-h-[320px] flex flex-col justify-between p-4 shadow-xl">
        {/* dApp Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-900">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-xs text-white">
              {dAppContentState === 'drainer' ? '☠️' : '⚡'}
            </div>
            <div>
              <div className="text-xs font-bold text-white font-mono">
                {dAppContentState === 'drainer' ? 'Solana Seeker Rewards (CLAIM)' : 'Jupiter Exchange'}
              </div>
              <div className="text-[9px] text-slate-500 font-mono">
                {currentUrl}
              </div>
            </div>
          </div>

          <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-1 bg-cyan-950/40 px-2 py-0.5 rounded-full border border-cyan-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>MWA Hooked</span>
          </div>
        </div>

        {/* dApp Dynamic Content */}
        {dAppContentState === 'drainer' ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Seeker Genesis Token Claim</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                Connect your Seeker Seed Vault to claim your 500 $SOL early adopter airdrop.
              </p>
            </div>

            {interceptionTriggered && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500 text-left text-xs space-y-1.5 animate-bounce">
                <div className="flex items-center gap-1.5 font-bold text-rose-300">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <span>BLOCKED! Drainer Attempt Intercepted</span>
                </div>
                <p className="text-[10px] text-rose-200">
                  Target dApp attempted to invoke <code className="bg-black/50 px-1 py-0.5 rounded">transferChecked</code> for your full balance. Vigil cut the connection before Seed Vault could prompt.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 space-y-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>You Pay:</span>
                <span>Balance: 4.82 SOL</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-white font-mono">
                <span>1.0000 SOL</span>
                <span className="text-xs text-cyan-400">Solana</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>You Receive:</span>
                <span>Best Route</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-white font-mono">
                <span>145.20 USDC</span>
                <span className="text-xs text-emerald-400">USD Coin</span>
              </div>
            </div>
          </div>
        )}

        {/* dApp Trigger Button */}
        <div>
          {dAppContentState === 'drainer' ? (
            <button
              onClick={handleDAppAction}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
            >
              <span>Connect Wallet & Claim 500 $SOL (Simulate Trap)</span>
            </button>
          ) : (
            <button
              onClick={handleDAppAction}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <span>Swap via Seeker Seed Vault</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
          <p className="text-[10px] text-slate-500 text-center mt-2 font-mono">
            Vigil AST Sandbox actively monitoring `window.solana` calls
          </p>
        </div>
      </div>
    </div>
  );
};
