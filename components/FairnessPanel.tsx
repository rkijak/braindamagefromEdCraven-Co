
import React, { useState, useEffect } from 'react';
import { sha256, generateKenoNumbers } from '../utils';

interface FairnessPanelProps {
  serverSeedHash: string;
  clientSeed: string;
  setClientSeed: (seed: string) => void;
  nonce: number;
  serverSeed: string; // The active unhashed seed (hidden in UI usually, but needed here for rotation/reveal)
  onRotateSeed: () => void;
}

const FairnessPanel: React.FC<FairnessPanelProps> = ({ 
  serverSeedHash, 
  clientSeed, 
  setClientSeed, 
  nonce,
  serverSeed,
  onRotateSeed
}) => {
  const [verifyServerSeed, setVerifyServerSeed] = useState('');
  const [verifyClientSeed, setVerifyClientSeed] = useState('');
  const [verifyNonce, setVerifyNonce] = useState('0');
  const [calculatedHash, setCalculatedHash] = useState('');
  const [calculatedNumbers, setCalculatedNumbers] = useState<number[]>([]);
  const [revealedSeed, setRevealedSeed] = useState<string | null>(null);

  // Auto-fill verification fields when a seed is revealed
  useEffect(() => {
    if (revealedSeed) {
        setVerifyServerSeed(revealedSeed);
        setVerifyClientSeed(clientSeed);
        setVerifyNonce((nonce - 1).toString()); // Verify the last game
    }
  }, [revealedSeed, clientSeed, nonce]);

  const handleCalculate = async () => {
    if (!verifyServerSeed) return;
    
    // 1. Calculate Hash of the Server Seed
    const hash = await sha256(verifyServerSeed);
    setCalculatedHash(hash);

    // 2. Generate Numbers
    const nums = await generateKenoNumbers(verifyServerSeed, verifyClientSeed, parseInt(verifyNonce) || 0);
    setCalculatedNumbers(nums);
  };

  const handleReveal = () => {
      setRevealedSeed(serverSeed);
      onRotateSeed();
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto w-full animate-fade-in pb-24">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Decentralized Fairness Verification
        </h2>
        <p className="text-slate-400">
            Our system uses decentralized cryptographic verification to ensure no manipulation is possible. 
            The result of every game is determined by the Community DAO before you play.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Active Settings */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 border-b border-slate-800 pb-2">Active DAO Settings</h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-slate-500 text-xs font-bold uppercase mb-1">Active Community Seed (Hashed)</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            value={serverSeedHash}
                            readOnly
                            className="w-full bg-slate-950 text-emerald-400 font-mono text-xs p-3 rounded border border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                        <div className="absolute right-3 top-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                        SHA256 hash of the secret Community DAO seed. Immutable and verifiable on-chain.
                    </p>
                </div>

                <div>
                    <label className="block text-slate-500 text-xs font-bold uppercase mb-1">Client Seed (Your Input)</label>
                    <input 
                        type="text" 
                        value={clientSeed}
                        onChange={(e) => setClientSeed(e.target.value)}
                        className="w-full bg-slate-950 text-white font-mono text-sm p-3 rounded border border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                        You can change this at any time to alter the outcome of future games.
                    </p>
                </div>

                <div>
                    <label className="block text-slate-500 text-xs font-bold uppercase mb-1">Nonce (Game Count)</label>
                    <input 
                        type="text" 
                        value={nonce}
                        readOnly
                        className="w-full bg-slate-950 text-slate-300 font-mono text-sm p-3 rounded border border-slate-700"
                    />
                </div>

                <div className="pt-4 border-t border-slate-800">
                    <button 
                        onClick={handleReveal}
                        className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg border border-slate-600 transition-all flex items-center justify-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                        Reveal & Rotate DAO Seed
                    </button>
                    <p className="text-[10px] text-center text-slate-500 mt-2">
                        Revealing the active seed allows you to verify past games but requires generating a new secret seed for future play.
                    </p>
                </div>
            </div>
        </div>

        {/* Right: Verification Tool */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl">
             <h3 className="text-lg font-bold text-white mb-4 border-b border-slate-800 pb-2">Verification Tool</h3>
             
             {revealedSeed && (
                 <div className="mb-4 bg-emerald-900/30 border border-emerald-500/50 p-3 rounded-lg">
                     <p className="text-emerald-400 text-xs font-bold uppercase mb-1">Seed Revealed!</p>
                     <p className="text-white font-mono text-xs break-all">{revealedSeed}</p>
                 </div>
             )}

             <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Previous Community Seed</label>
                        <input 
                            type="text" 
                            value={verifyServerSeed}
                            onChange={(e) => setVerifyServerSeed(e.target.value)}
                            placeholder="Paste unhashed community seed..."
                            className="w-full bg-slate-950 text-slate-200 text-xs p-2 rounded border border-slate-700 focus:border-indigo-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Previous Client Seed</label>
                        <input 
                            type="text" 
                            value={verifyClientSeed}
                            onChange={(e) => setVerifyClientSeed(e.target.value)}
                            placeholder="Paste client seed..."
                            className="w-full bg-slate-950 text-slate-200 text-xs p-2 rounded border border-slate-700 focus:border-indigo-500 outline-none"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Nonce</label>
                    <input 
                        type="number" 
                        value={verifyNonce}
                        onChange={(e) => setVerifyNonce(e.target.value)}
                        className="w-full bg-slate-950 text-slate-200 text-xs p-2 rounded border border-slate-700 focus:border-indigo-500 outline-none"
                    />
                </div>

                <button 
                    onClick={handleCalculate}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all text-sm mt-2"
                >
                    Verify Outcome
                </button>

                {calculatedHash && (
                    <div className="mt-4 p-4 bg-slate-950 rounded-lg border border-slate-700 animate-fade-in">
                        <div className="mb-3">
                            <span className="text-[10px] text-slate-500 uppercase font-bold block">Calculated SHA256 Hash</span>
                            <span className="text-[10px] font-mono text-emerald-400 break-all">{calculatedHash}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Resulting Numbers</span>
                            <div className="flex flex-wrap gap-1">
                                {calculatedNumbers.map(n => (
                                    <span key={n} className="inline-block w-6 h-6 leading-6 text-center rounded bg-indigo-600 text-white text-xs font-bold">
                                        {n}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
             </div>
        </div>
      </div>
      
      {/* Visual Flow Explanation */}
      <div className="mt-8 bg-slate-900/50 rounded-xl border border-slate-800 p-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">How it works</h3>
          <div className="flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
               <div className="p-3 bg-slate-950 border border-slate-700 rounded text-center w-full md:w-auto">
                   <span className="block font-bold text-white mb-1">Community Seed</span>
                   Generated decentrally by the DAO. No central server control.
               </div>
               <span className="text-lg font-bold text-slate-700">+</span>
               <div className="p-3 bg-slate-950 border border-slate-700 rounded text-center w-full md:w-auto">
                   <span className="block font-bold text-white mb-1">Client Seed</span>
                   Chosen by you. Ensures we can't control the outcome alone.
               </div>
               <span className="text-lg font-bold text-slate-700">+</span>
               <div className="p-3 bg-slate-950 border border-slate-700 rounded text-center w-full md:w-auto">
                   <span className="block font-bold text-white mb-1">Nonce</span>
                   Counter that increments every game (0, 1, 2...).
               </div>
               <span className="text-lg font-bold text-slate-700">=</span>
               <div className="p-3 bg-indigo-900/20 border border-indigo-500/30 rounded text-center w-full md:w-auto">
                   <span className="block font-bold text-indigo-400 mb-1">SHA256 Hash</span>
                   The deterministic source of the random numbers.
               </div>
          </div>
      </div>
    </div>
  );
};

export default FairnessPanel;
