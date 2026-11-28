import React from 'react';
import { VigilProvider, useVigil } from './context/VigilContext';
import { SeekerMobileShell } from './components/SeekerMobileShell';
import { Header } from './components/Header';
import { ScannerInput } from './components/ScannerInput';
import { HumanSafetyCard } from './components/HumanSafetyCard';
import { VoiceAlertBanner } from './components/VoiceAlertBanner';
import { ThreatRadar } from './components/ThreatRadar';
import { SettingsModal } from './components/SettingsModal';
import { MwaSigningModal } from './components/MwaSigningModal';
import { ShieldedBrowser } from './components/ShieldedBrowser';
import { Shield, Compass, Activity, Settings } from 'lucide-react';

const MainView: React.FC = () => {
  const { activeTab, setActiveTab } = useVigil();

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        <Header />

        <div className="p-4 space-y-4">
          {activeTab === 'scanner' && (
            <>
              {/* Dynamic Voice Alert Banner */}
              <VoiceAlertBanner />

              {/* Safety Card (Safe vs High-Risk Drainer) */}
              <HumanSafetyCard />

              {/* Scanner Form & Quick Presets */}
              <ScannerInput />
            </>
          )}

          {activeTab === 'browser' && <ShieldedBrowser />}

          {activeTab === 'threats' && <ThreatRadar />}

          {activeTab === 'settings' && <SettingsModal />}
        </div>
      </div>

      {/* Solana Seeker Bottom Navigation Bar */}
      <nav className="sticky bottom-0 z-30 bg-[#08090C]/95 backdrop-blur-md border-t border-white/5 py-2 px-4 flex items-center justify-around">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'scanner' ? 'text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Shield className="w-5 h-5" />
          <span className="text-[10px] font-mono">Shield</span>
        </button>

        <button
          onClick={() => setActiveTab('browser')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'browser' ? 'text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-mono">Browser</span>
        </button>

        <button
          onClick={() => setActiveTab('threats')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'threats' ? 'text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Activity className="w-5 h-5" />
          <span className="text-[10px] font-mono">Radar</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'settings' ? 'text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-mono">Config</span>
        </button>
      </nav>

      {/* MWA Seed Vault Signing Modal */}
      <MwaSigningModal />
    </div>
  );
};

export function App() {
  return (
    <VigilProvider>
      <SeekerMobileShell>
        <MainView />
      </SeekerMobileShell>
    </VigilProvider>
  );
}

export default App;
