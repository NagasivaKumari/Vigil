import React from 'react';
import { Shield, ShieldAlert, Wifi, BatteryCharging, Radio, Volume2 } from 'lucide-react';
import { useVigil } from '../context/VigilContext';
import { truncateAddress } from '../utils/solana';

export const Header: React.FC = () => {
  const { wallet, scanResult, isVoicePlaying, triggerVoiceAlert } = useVigil();

  return (
    <header className="sticky top-0 z-30 bg-[#08090C]/90 backdrop-blur-md border-b border-white/5 px-4 py-3">
      {/* Top Device Bar */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-300 font-semibold tracking-wide">SOLANA SEEKER</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
            SEED VAULT
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <span className="text-[10px] text-cyan-400 font-medium">DEVNET</span>
          <Wifi className="w-3.5 h-3.5" />
          <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
              scanResult?.threatLevel === 'CRITICAL_RISK'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-alarm-pulse'
                : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
            }`}>
              {scanResult?.threatLevel === 'CRITICAL_RISK' ? (
                <ShieldAlert className="w-5 h-5 text-rose-500" />
              ) : (
                <Shield className="w-5 h-5 text-cyan-400" />
              )}
            </div>
            {isVoicePlaying && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-1">
                VIGIL
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                  SHIELD
                </span>
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">Autonomous Voice Guard</p>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2">
          {scanResult && !scanResult.isSafe && (
            <button
              onClick={() => triggerVoiceAlert()}
              className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[11px] font-semibold flex items-center gap-1.5 transition-all hover:bg-rose-500/30 active:scale-95"
              title="Replay Voice Alert"
            >
              <Volume2 className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>Voice Alert</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <Radio className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 font-medium">{wallet.balance.toFixed(2)} SOL</span>
            <span className="text-slate-500 text-[10px]">|</span>
            <span className="text-cyan-400 text-[10px] font-semibold">
              {wallet.publicKey ? truncateAddress(wallet.publicKey, 3) : 'Connect'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
