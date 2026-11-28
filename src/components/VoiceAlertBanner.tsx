import React from 'react';
import { Volume2, VolumeX, Radio, Sparkles } from 'lucide-react';
import { useVigil } from '../context/VigilContext';

export const VoiceAlertBanner: React.FC = () => {
  const { scanResult, isVoicePlaying, triggerVoiceAlert, stopVoiceAlert } = useVigil();

  if (!scanResult || scanResult.isSafe) {
    return null;
  }

  return (
    <div className="rounded-2xl p-3.5 bg-gradient-to-r from-rose-950/60 via-slate-900 to-rose-950/60 border border-rose-500/40 flex items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
          <Volume2 className={`w-5 h-5 ${isVoicePlaying ? 'animate-bounce text-rose-400' : 'text-rose-300'}`} />
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-500/30 text-rose-200 border border-rose-500/40 font-bold uppercase">
              ElevenLabs Neural Alert
            </span>
            {isVoicePlaying && (
              <span className="flex items-center gap-1 text-[10px] text-rose-300 font-mono">
                <Radio className="w-3 h-3 text-rose-400 animate-pulse" /> Speaking...
              </span>
            )}
          </div>
          <p className="text-xs text-slate-200 font-medium line-clamp-1 mt-0.5">
            {scanResult.audioWarningText || "Warning: Potential wallet drainer detected. Do not approve."}
          </p>
        </div>
      </div>

      <div className="shrink-0">
        {isVoicePlaying ? (
          <button
            onClick={stopVoiceAlert}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 transition-all"
            title="Mute alert"
          >
            <VolumeX className="w-4 h-4 text-slate-400" />
          </button>
        ) : (
          <button
            onClick={() => triggerVoiceAlert()}
            className="px-2.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs font-mono flex items-center gap-1 transition-all shadow-md active:scale-95"
          >
            Play
          </button>
        )}
      </div>
    </div>
  );
};
