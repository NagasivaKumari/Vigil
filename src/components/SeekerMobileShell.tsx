import React, { useState } from 'react';
import { Smartphone, Monitor } from 'lucide-react';

interface SeekerMobileShellProps {
  children: React.ReactNode;
}

export const SeekerMobileShell: React.FC<SeekerMobileShellProps> = ({ children }) => {
  const [deviceFrameMode, setDeviceFrameMode] = useState<boolean>(true);

  return (
    <div className="min-h-screen bg-[#050608] flex flex-col items-center justify-start p-0 sm:p-4 md:p-6">
      {/* Top Device Viewport Switcher (Floating on Desktop) */}
      <div className="hidden sm:flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-mono shadow-md z-40">
        <span className="text-slate-400 text-[11px]">View Mode:</span>
        <button
          onClick={() => setDeviceFrameMode(true)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-all ${
            deviceFrameMode
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Seeker Phone Frame</span>
        </button>
        <button
          onClick={() => setDeviceFrameMode(false)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-all ${
            !deviceFrameMode
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Full Responsive</span>
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`w-full transition-all duration-300 ${
          deviceFrameMode
            ? 'max-w-[430px] rounded-[44px] border-[10px] border-[#1A1D24] shadow-2xl shadow-cyan-950/40 overflow-hidden relative min-h-[880px] bg-[#08090C] flex flex-col'
            : 'max-w-2xl bg-[#08090C] rounded-3xl border border-slate-800 shadow-xl overflow-hidden min-h-screen sm:min-h-0'
        }`}
      >
        {/* Physical Camera Notch (for Seeker Frame) */}
        {deviceFrameMode && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#111317] border border-slate-800 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-cyan-900"></div>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col">{children}</div>

        {/* Bottom Seeker Home Indicator Bar */}
        {deviceFrameMode && (
          <div className="w-full py-2 flex items-center justify-center bg-black/40">
            <div className="w-32 h-1 bg-slate-600/60 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};
