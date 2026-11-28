import React, { useState } from 'react';
import { X, ShieldCheck, ShieldAlert, CheckCircle2, Lock, AlertOctagon, Smartphone, ArrowRight, Loader2 } from 'lucide-react';
import { useVigil } from '../context/VigilContext';
import { truncateAddress } from '../utils/solana';

export const MwaSigningModal: React.FC = () => {
  const { isMwaModalOpen, closeMwaModal, scanResult, wallet } = useVigil();
  const [isSigning, setIsSigning] = useState(false);
  const [signatureSuccess, setSignatureSuccess] = useState<string | null>(null);
  const [hasAcknowledgedOverride, setHasAcknowledgedOverride] = useState(false);

  if (!isMwaModalOpen) return null;

  const isSafe = scanResult?.isSafe;

  const handleSignTransaction = async () => {
    setIsSigning(true);
    // Simulate Solana Mobile Wallet Adapter (MWA) Seed Vault secure signature
    await new Promise((resolve) => setTimeout(resolve, 1600));
    setIsSigning(false);
    // Generate realistic Solana transaction signature
    const sampleSig = Array.from({ length: 88 }, () => '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Math.floor(Math.random() * 58)]).join('');
    setSignatureSuccess(sampleSig);
  };

  const handleClose = () => {
    setSignatureSuccess(null);
    setHasAcknowledgedOverride(false);
    closeMwaModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full sm:max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Top Handle for mobile drag */}
        <div className="w-12 h-1.5 bg-slate-700/60 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                Solana Mobile Wallet Adapter (MWA)
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">Seeker Seed Vault Enclave</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {signatureSuccess ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500/60 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Transaction Executed Safely</h4>
              <p className="text-xs text-slate-400 mt-1">Signed via native Solana Seeker Seed Vault</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-left font-mono text-[10px] space-y-1">
              <div className="text-slate-500">Transaction Signature:</div>
              <div className="text-cyan-400 break-all select-all font-semibold">{signatureSuccess}</div>
              <div className="text-slate-500 pt-1">Network: Solana Devnet • Confirmed</div>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            {/* Target dApp info */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Target Origin:</span>
                <span className="text-white font-mono font-semibold">{scanResult?.url || 'dApp Target'}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Connected Wallet:</span>
                <span className="text-cyan-400 font-mono">
                  {wallet.publicKey ? truncateAddress(wallet.publicKey, 4) : 'Not Connected'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Vigil Security Verification:</span>
                <span className={`font-mono font-bold ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isSafe ? 'VERIFIED (SAFE)' : 'DRAINER HAZARD'}
                </span>
              </div>
            </div>

            {/* If Not Safe, Warning Override */}
            {!isSafe && (
              <div className="p-3 rounded-2xl bg-rose-950/40 border border-rose-500/50 space-y-2.5 text-xs text-rose-200">
                <div className="flex items-center gap-2 font-bold text-rose-400">
                  <AlertOctagon className="w-4 h-4 shrink-0" />
                  <span>BLOCKED BY VIGIL DEFENSE</span>
                </div>
                <p className="text-[11px] leading-relaxed text-rose-300">
                  This transaction has a high risk of draining your token accounts. Bypassing this safety lock requires explicit confirmation.
                </p>
                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasAcknowledgedOverride}
                    onChange={(e) => setHasAcknowledgedOverride(e.target.checked)}
                    className="mt-0.5 rounded border-rose-500 text-rose-600 focus:ring-rose-500"
                  />
                  <span className="text-[10px] text-rose-300 select-none">
                    I understand this site may steal all my SOL and tokens. Override lock at my own risk.
                  </span>
                </label>
              </div>
            )}

            {/* Instruction simulation */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Transaction Instructions ({isSafe ? '1 Instruction' : 'Malicious Sweep Payload'})
              </span>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono space-y-1 text-slate-300">
                {isSafe ? (
                  <div className="flex items-center justify-between">
                    <span>Program: SystemProgram::Transfer</span>
                    <span className="text-emerald-400">0.001 SOL</span>
                  </div>
                ) : (
                  <div className="space-y-1 text-rose-300">
                    <div className="text-rose-400 font-bold">⚠️ TokenProgram::TransferChecked (ALL BALANCES)</div>
                    <div className="text-[10px] text-slate-500">Destination: 7XgNnQf3bVq7aV4YtT1cM8kL5sW2zR9pA3jK6dF4eH1g</div>
                  </div>
                )}
              </div>
            </div>

            {/* Signing Button */}
            <div className="pt-2">
              {isSafe ? (
                <button
                  onClick={handleSignTransaction}
                  disabled={isSigning}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all active:scale-95"
                >
                  {isSigning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Communicating with Seed Vault...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Approve & Sign via Seed Vault</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleSignTransaction}
                  disabled={!hasAcknowledgedOverride || isSigning}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    hasAcknowledgedOverride
                      ? 'bg-rose-600 hover:bg-rose-500 text-white active:scale-95'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isSigning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Overriding & Signing...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Force Sign (High Risk)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
