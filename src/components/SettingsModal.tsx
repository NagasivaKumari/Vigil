import React, { useState } from 'react';
import { Settings, Key, Database, Mic, Globe, Save, Check } from 'lucide-react';
import { useVigil } from '../context/VigilContext';

export const SettingsModal: React.FC = () => {
  const { settings, updateSettings } = useVigil();
  const [elevenlabsKey, setElevenlabsKey] = useState(settings.elevenlabsApiKey);
  const [supabaseUrl, setSupabaseUrl] = useState(settings.supabaseUrl);
  const [supabaseKey, setSupabaseKey] = useState(settings.supabaseKey);
  const [firecrawlKey, setFirecrawlKey] = useState(settings.firecrawlApiKey);
  const [rpcUrl, setRpcUrl] = useState(settings.rpcUrl);
  const [autoPlayVoice, setAutoPlayVoice] = useState(settings.autoPlayVoice);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      elevenlabsApiKey: elevenlabsKey,
      supabaseUrl,
      supabaseKey,
      firecrawlApiKey: firecrawlKey,
      rpcUrl,
      autoPlayVoice,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
        <Settings className="w-5 h-5 text-cyan-400" />
        <h2 className="text-sm font-bold text-white">Vigil Integration Settings</h2>
      </div>

      <form onSubmit={handleSave} className="space-y-3.5 text-xs">
        {/* ElevenLabs */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
            <Mic className="w-3.5 h-3.5 text-rose-400" />
            ElevenLabs API Key:
          </label>
          <input
            type="password"
            value={elevenlabsKey}
            onChange={(e) => setElevenlabsKey(e.target.value)}
            placeholder="xi-api-key..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
          <p className="text-[10px] text-slate-500 font-mono">
            Powers real-time urgent voice warnings for Solana Seeker.
          </p>
        </div>

        {/* Firecrawl */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
            <Globe className="w-3.5 h-3.5 text-orange-400" />
            Firecrawl API Key:
          </label>
          <input
            type="password"
            value={firecrawlKey}
            onChange={(e) => setFirecrawlKey(e.target.value)}
            placeholder="fc-..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
          <p className="text-[10px] text-slate-500 font-mono">
            Crawls live dApp HTML & scripts to extract exploit patterns.
          </p>
        </div>

        {/* Supabase */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            Supabase Project URL:
          </label>
          <input
            type="text"
            value={supabaseUrl}
            onChange={(e) => setSupabaseUrl(e.target.value)}
            placeholder="https://xyz.supabase.co"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
            <Key className="w-3.5 h-3.5 text-emerald-400" />
            Supabase Anon / Service Key:
          </label>
          <input
            type="password"
            value={supabaseKey}
            onChange={(e) => setSupabaseKey(e.target.value)}
            placeholder="ey..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
          <p className="text-[10px] text-slate-500 font-mono">
            Connects to live blacklisted drainers & threat signature tables.
          </p>
        </div>

        {/* Solana RPC */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
            <Globe className="w-3.5 h-3.5 text-purple-400" />
            Solana RPC Endpoint:
          </label>
          <input
            type="text"
            value={rpcUrl}
            onChange={(e) => setRpcUrl(e.target.value)}
            placeholder="https://api.devnet.solana.com"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Autonomous Voice Toggle */}
        <div className="pt-2 flex items-center justify-between">
          <div>
            <span className="text-slate-200 font-semibold text-xs block">Autonomous Voice Intervention</span>
            <span className="text-[10px] text-slate-500">Auto-play spoken warnings when threats are found</span>
          </div>
          <input
            type="checkbox"
            checked={autoPlayVoice}
            onChange={(e) => setAutoPlayVoice(e.target.checked)}
            className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-900"
          />
        </div>

        <button
          type="submit"
          className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-cyan-500/20"
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Settings Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Configurations</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
