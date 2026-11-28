import React from 'react';
import { Shield, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useVigil } from '../context/VigilContext';
import { truncateAddress } from '../utils/solana';

export const ThreatRadar: React.FC = () => {
  const { scanHistory, runScan } = useVigil();

  return (
    <div className="space-y-4">
      {/* Network Threat Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 font-mono">DRAINERS BLOCKED</div>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1">1,842</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 font-mono">VOICE ALERTS</div>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">3,490</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 font-mono">VERIFIED DAPPS</div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">450+</div>
        </div>
      </div>

      {/* Live Threat Feed */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            Live Threat Radar & Scan History
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Real-time Telemetry</span>
        </div>

        {scanHistory.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-500 font-mono">
            No recent scans recorded. Enter a dApp URL above to begin.
          </div>
        ) : (
          <div className="space-y-2">
            {scanHistory.map((item, index) => {
              const isCrit = item.threatLevel === 'CRITICAL_RISK';
              const isSusp = item.threatLevel === 'SUSPICIOUS';

              return (
                <div
                  key={`${item.url}-${index}`}
                  onClick={() => runScan(item.url, item.targetAddress)}
                  className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 cursor-pointer transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isCrit
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : isSusp
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {isCrit ? (
                        <AlertTriangle className="w-4 h-4 text-rose-400" />
                      ) : isSusp ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>

                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-white truncate font-mono">
                        {item.url}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                        <span>•</span>
                        <span className="text-slate-400">Score: {item.riskScore}/100</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 font-bold ${
                    isCrit
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : isSusp
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}>
                    {item.threatLevel.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
