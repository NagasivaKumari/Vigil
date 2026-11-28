import React from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  Unlock, 
  Volume2, 
  ExternalLink, 
  CheckCircle2, 
  Flame, 
  Info,
  ChevronRight
} from 'lucide-react';
import { useVigil } from '../context/VigilContext';
import confetti from 'canvas-confetti';

export const HumanSafetyCard: React.FC = () => {
  const { scanResult, isScanning, openMwaModal, triggerVoiceAlert } = useVigil();

  if (isScanning) {
    return (
      <div className="rounded-3xl p-6 bg-slate-900/80 border border-cyan-500/30 flex flex-col items-center justify-center text-center space-y-3 min-h-[260px] animate-pulse">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 border-2 border-cyan-500/50 flex items-center justify-center animate-spin">
            <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
          </div>
        </div>
        <div>
          <h3 className="text-base font-bold text-white font-mono tracking-tight">CRAWLING & INSPECTING</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-[260px]">
            Firecrawl extracting scripts • Supabase querying exploit blacklists...
          </p>
        </div>
      </div>
    );
  }

  if (!scanResult) {
    return null;
  }

  const isCritical = scanResult.threatLevel === 'CRITICAL_RISK';
  const isSuspicious = scanResult.threatLevel === 'SUSPICIOUS';
  const isSafe = scanResult.isSafe;

  const handleSafeAction = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#14F195', '#00F0FF', '#9945FF']
    });
    openMwaModal();
  };

  return (
    <div className={`rounded-3xl p-5 border transition-all duration-300 relative overflow-hidden ${
      isCritical
        ? 'bg-rose-950/20 border-rose-500/50 shadow-2xl shadow-rose-950/60'
        : isSuspicious
        ? 'bg-amber-950/20 border-amber-500/40 shadow-xl shadow-amber-950/40'
        : 'bg-emerald-950/20 border-emerald-500/40 shadow-xl shadow-emerald-950/30'
    }`}>
      {/* Background glow orb */}
      <div className={`absolute -right-16 -top-16 w-44 h-44 rounded-full blur-3xl pointer-events-none ${
        isCritical ? 'bg-rose-600/15' : isSuspicious ? 'bg-amber-600/15' : 'bg-emerald-500/15'
      }`} />

      {/* Status Header */}
      <div className="flex items-start justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            isCritical
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 animate-alarm-pulse'
              : isSuspicious
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
          }`}>
            {isCritical ? (
              <ShieldAlert className="w-7 h-7 text-rose-500" />
            ) : isSuspicious ? (
              <AlertTriangle className="w-7 h-7 text-amber-400" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold tracking-wider px-2 py-0.5 rounded-full uppercase ${
                isCritical
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : isSuspicious
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}>
                {isCritical ? 'CRITICAL THREAT' : isSuspicious ? 'HIGH SUSPICION' : 'VERIFIED SAFE'}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-white tracking-tight mt-0.5">
              {isCritical
                ? 'Drainer Threat Detected'
                : isSuspicious
                ? 'Review Required'
                : 'Safe to Connect & Sign'}
            </h2>
          </div>
        </div>

        {/* Risk Score Gauge */}
        <div className="text-right shrink-0">
          <div className="text-2xl font-black font-mono leading-none flex items-baseline justify-end">
            <span className={isCritical ? 'text-rose-400' : isSuspicious ? 'text-amber-400' : 'text-emerald-400'}>
              {scanResult.riskScore}
            </span>
            <span className="text-xs text-slate-500 font-normal">/100</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
            Risk Score
          </span>
        </div>
      </div>

      {/* Human-Language Summary */}
      <div className="mt-4 p-3.5 rounded-2xl bg-black/40 border border-white/5 relative z-10">
        <p className="text-xs font-medium text-slate-200 leading-relaxed">
          {scanResult.summary}
        </p>
      </div>

      {/* Detailed Plain-English Findings */}
      {scanResult.findings.length > 0 && (
        <div className="mt-3 space-y-2 relative z-10">
          <span className="text-[11px] font-mono font-semibold text-slate-400 tracking-wide uppercase px-1">
            Safety Breakdown ({scanResult.findings.length})
          </span>

          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {scanResult.findings.map((f) => (
              <div
                key={f.id}
                className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-1 text-left"
              >
                <div className="flex items-center gap-1.5">
                  {f.severity === 'critical' ? (
                    <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  ) : f.severity === 'high' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-slate-200 font-mono">
                    {f.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 pl-5 leading-normal">
                  {f.description}
                </p>
                <div className="pl-5 pt-0.5 text-[10px] font-semibold text-slate-300">
                  <span className="text-cyan-400">Action: </span>
                  {f.humanRecommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Guard Controls */}
      <div className="mt-5 pt-4 border-t border-white/10 flex flex-col gap-2 relative z-10">
        {isSafe ? (
          <button
            onClick={handleSafeAction}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-98 transition-all"
          >
            <Unlock className="w-4 h-4" />
            <span>Launch Seed Vault / MWA Signer</span>
            <ChevronRight className="w-4 h-4 ml-auto" />
          </button>
        ) : (
          <div className="space-y-2">
            <button
              disabled
              className="w-full py-3.5 px-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed opacity-90"
            >
              <Lock className="w-4 h-4 text-rose-400" />
              <span>TRANSACTION SIGNING HARD-LOCKED (PROTECTED)</span>
            </button>

            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => triggerVoiceAlert()}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-mono flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                <span>Re-listen to Voice Alert</span>
              </button>

              <button
                onClick={openMwaModal}
                className="text-[11px] text-slate-500 hover:text-slate-400 underline font-mono"
              >
                Override Warning (Unsafe)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
