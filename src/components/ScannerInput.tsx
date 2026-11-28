import React, { useState } from 'react';
import { Search, Globe, Shield, AlertTriangle, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { useVigil } from '../context/VigilContext';

const PRESET_TARGETS = [
  {
    name: '🚨 Live Drainer',
    url: 'https://claim-airdrop-seeker.top/claim',
    type: 'drainer',
    badge: 'Angel Drainer Clone',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
  {
    name: '⚠️ Suspicious Mint',
    url: 'https://sol-reward-bonus.site',
    type: 'suspicious',
    badge: 'Fake Token Program',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  {
    name: '🛡️ Jupiter Exchange',
    url: 'https://jup.ag',
    type: 'safe',
    badge: 'Verified Protocol',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  {
    name: '🛡️ Raydium DEX',
    url: 'https://raydium.io',
    type: 'safe',
    badge: 'Official AMM',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
];

export const ScannerInput: React.FC = () => {
  const { runScan, isScanning } = useVigil();
  const [inputUrl, setInputUrl] = useState('');
  const [contractAddress, setContractAddress] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    runScan(inputUrl.trim(), contractAddress.trim() || undefined);
  };

  const handleSelectPreset = (url: string) => {
    setInputUrl(url);
    runScan(url);
  };

  return (
    <div className="space-y-3">
      {/* Target dApp Input Form */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative rounded-2xl bg-slate-900/90 border border-slate-800 p-1.5 focus-within:border-cyan-500/60 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all shadow-lg">
          <div className="flex items-center px-3 py-1.5 gap-2">
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="Paste target dApp URL (e.g. claim-sol.xyz)..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
            />
            {inputUrl && (
              <button
                type="button"
                onClick={() => setInputUrl('')}
                className="text-xs text-slate-500 hover:text-slate-300 font-mono"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={isScanning || !inputUrl.trim()}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-40 transition-all active:scale-95 shrink-0"
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </>
              )}
            </button>
          </div>

          {/* Optional Contract Address field */}
          {showAdvanced && (
            <div className="px-3 pt-2 pb-1 border-t border-slate-800/80 mt-1 flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono shrink-0">Program / ATA:</span>
              <input
                type="text"
                value={contractAddress}
                onChange={(e) => setContractAddress(e.target.value)}
                placeholder="Target Solana Public Key (optional)..."
                className="w-full bg-transparent text-xs text-cyan-300 placeholder-slate-600 focus:outline-none font-mono"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-2 pt-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 font-mono"
          >
            {showAdvanced ? '− Hide Contract Field' : '+ Specify Program / Mint Address'}
          </button>
          <span className="text-[10px] text-slate-500 font-mono">
            Powered by Firecrawl + Supabase
          </span>
        </div>
      </form>

      {/* Preset Targets (1-Click Test Scenarios) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-mono">
          <span className="flex items-center gap-1 font-semibold text-slate-300">
            <Sparkles className="w-3 h-3 text-cyan-400" /> Test Scenarios (1-Tap Simulation):
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {PRESET_TARGETS.map((preset) => (
            <button
              key={preset.url}
              onClick={() => handleSelectPreset(preset.url)}
              disabled={isScanning}
              className="text-left p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40 active:scale-[0.98] transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-200 group-hover:text-white">
                  {preset.name}
                </span>
              </div>
              <span className={`inline-block text-[9px] font-mono px-1.5 py-0.5 rounded border ${preset.badgeColor}`}>
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
