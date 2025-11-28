
import React, { useState, useEffect } from 'react';
import { SimulationAction } from '../types';
import { audioService } from '../services/audioService';
import { KENO_VARIANTS } from '../utils';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

interface ControlPanelProps {
  onAction: (action: SimulationAction) => void;
  onKenoPlay: (selected: number[], risk: RiskLevel, clientSeed: string, betAmount: number, variantId: string) => void;
  isSimulating: boolean;
  tolerance: number;
  kenoDrawnNumbers: number[];
  serverSeedHash: string;
  clientSeed: string;
  setClientSeed: (seed: string) => void;
  nonce: number;
  balance: number;
  onNavigateToFairness: () => void;
  winStreak: number;
  recoverySpeed: number;
  setRecoverySpeed: (speed: number) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onAction, 
  onKenoPlay, 
  isSimulating, 
  tolerance,
  kenoDrawnNumbers,
  serverSeedHash,
  clientSeed,
  setClientSeed,
  nonce,
  balance,
  onNavigateToFairness,
  winStreak,
  recoverySpeed,
  setRecoverySpeed
}) => {
  const [mode, setMode] = useState<'SIMPLE' | 'KENO'>('KENO');
  const [activeVariantId, setActiveVariantId] = useState<string>('keno_40');
  const [selectedSpots, setSelectedSpots] = useState<number[]>([]);
  const [risk, setRisk] = useState<RiskLevel>('MEDIUM');
  const [betAmount, setBetAmount] = useState<number>(5);
  
  const activeVariant = KENO_VARIANTS[activeVariantId];

  // Auto-switch to result view
  useEffect(() => {
    if (kenoDrawnNumbers.length > 0 && mode !== 'KENO') {
        setMode('KENO');
    }
  }, [kenoDrawnNumbers, mode]);

  // Clear selections when variant changes
  useEffect(() => {
    setSelectedSpots([]);
  }, [activeVariantId]);

  const handleSimpleGamble = () => {
    if (isSimulating) return;
    onAction(SimulationAction.ANTICIPATION);
  };

  const handleAbstain = () => {
    if (isSimulating) return;
    onAction(SimulationAction.WITHDRAWAL);
  };

  const toggleSpot = (num: number) => {
    if (isSimulating) return;
    audioService.playClick();
    if (selectedSpots.includes(num)) {
      setSelectedSpots(prev => prev.filter(n => n !== num));
    } else {
      if (selectedSpots.length < 10) {
        setSelectedSpots(prev => [...prev, num]);
      }
    }
  };

  const handleKenoStart = () => {
    if (isSimulating || selectedSpots.length === 0) return;
    if (balance < betAmount) {
        audioService.playLoss(); // Deny sound
        return; 
    }
    onKenoPlay(selectedSpots, risk, clientSeed, betAmount, activeVariantId);
  };

  const handleQuickPick = () => {
    if (isSimulating) return;
    audioService.playClick();
    const picks: number[] = [];
    while(picks.length < (5)) { 
        const r = Math.floor(Math.random() * activeVariant.maxNum) + 1;
        if(!picks.includes(r)) picks.push(r);
    }
    setSelectedSpots(picks);
  };

  const toleranceColor = tolerance > 0.5 ? 'text-red-400' : 'text-slate-400';
  const matches = selectedSpots.filter(s => kenoDrawnNumbers.includes(s)).length;
  const currentPayouts = activeVariant.paytable[selectedSpots.length] || {};

  return (
    <div className="flex flex-col bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl shrink-0">
        {/* Header / Mode Switcher */}
        <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-slate-950/50">
            <h3 className="text-md font-bold text-white flex items-center gap-2">
                Action Center
                {isSimulating && mode === 'KENO' && <span className="text-xs text-amber-500 animate-pulse font-mono tracking-widest">[ DRAWING... ]</span>}
            </h3>
            <div className="flex bg-slate-800 rounded-lg p-1">
                <button 
                    onClick={() => { audioService.playClick(); setMode('SIMPLE'); }}
                    className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${mode === 'SIMPLE' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    SIMPLE
                </button>
                <button 
                    onClick={() => { audioService.playClick(); setMode('KENO'); }}
                    className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${mode === 'KENO' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    KENO
                </button>
            </div>
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2 bg-slate-950 flex justify-between items-center text-xs border-b border-slate-800/50">
             <div className="flex gap-2 items-center">
                <div className={`w-2 h-2 rounded-full ${tolerance > 0.6 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                <span className="text-slate-500">Biological Tolerance:</span>
                <span className={`font-mono font-bold ${toleranceColor}`}>
                    {(tolerance * 100).toFixed(0)}%
                </span>
             </div>
             
             {/* Hot Streak Indicator */}
             {winStreak > 1 && (
               <div className="flex items-center gap-1 animate-pulse">
                 <span className="text-orange-500 text-base">🔥</span>
                 <span className="text-orange-400 font-bold italic">HOT STREAK: {winStreak}</span>
               </div>
             )}

             {mode === 'KENO' && kenoDrawnNumbers.length > 0 && (
                 <div className="flex gap-3 font-bold bg-slate-800 px-3 py-1 rounded-full animate-pulse border border-slate-700">
                     <span className="text-slate-400 uppercase tracking-widest text-[10px] mt-0.5">MATCHES</span>
                     <span className={`text-sm ${matches > 0 ? 'text-emerald-400' : 'text-slate-400'}`}>{matches} <span className="text-slate-600">/</span> {selectedSpots.length}</span>
                 </div>
             )}
        </div>
        
        <div className="p-4 bg-slate-900/50">
            {mode === 'SIMPLE' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px]">
                    <button
                        onClick={handleSimpleGamble}
                        disabled={isSimulating}
                        className={`
                            group relative flex flex-col items-center justify-center p-8 rounded-xl
                            transition-all duration-200
                            ${isSimulating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01] active:scale-95'}
                            bg-gradient-to-br from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600
                            text-white font-bold shadow-2xl shadow-indigo-900/30 border border-indigo-500/30
                        `}
                    >
                         <span className="text-4xl mb-4">🎰</span>
                         <span className="tracking-widest text-2xl uppercase">Single Bet</span>
                         <span className="text-xs font-normal opacity-70 mt-2 uppercase tracking-wide">Trigger Dopamine Surge</span>
                    </button>

                    <button
                        onClick={handleAbstain}
                        disabled={isSimulating}
                        className={`
                            group relative flex flex-col items-center justify-center p-8 rounded-xl
                            transition-all duration-200
                            ${isSimulating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01] active:scale-95'}
                            bg-slate-800 hover:bg-slate-700 border border-slate-600
                            text-slate-200 font-bold shadow-xl
                        `}
                    >
                        <span className="text-4xl mb-4">🛑</span>
                        <span className="tracking-widest text-2xl uppercase">Abstain</span>
                        <span className="text-xs font-normal opacity-60 mt-2 uppercase tracking-wide">Enter Withdrawal Phase</span>
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-4 animate-fade-in">
                    
                    {/* Controls Row */}
                    <div className="flex flex-wrap gap-4 items-end justify-between bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                        {/* Variant Selector */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Game Mode</span>
                            <div className="flex gap-1 bg-slate-900 p-0.5 rounded border border-slate-700">
                                {Object.values(KENO_VARIANTS).map((v) => (
                                    <button
                                        key={v.id}
                                        onClick={() => { audioService.playClick(); setActiveVariantId(v.id); }}
                                        disabled={isSimulating}
                                        className={`
                                            px-3 py-1.5 rounded text-[10px] font-bold transition-all
                                            ${activeVariantId === v.id 
                                                ? 'bg-slate-700 text-white shadow-sm' 
                                                : 'text-slate-500 hover:text-slate-300'}
                                        `}
                                    >
                                        {v.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                         {/* Risk */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Volatility Level</span>
                            <div className="flex gap-1">
                                {(['LOW', 'MEDIUM', 'HIGH'] as RiskLevel[]).map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => { audioService.playClick(); setRisk(level); }}
                                        disabled={isSimulating}
                                        className={`
                                            px-3 py-1.5 rounded text-[10px] font-bold transition-all border
                                            ${risk === level 
                                                ? level === 'HIGH' ? 'bg-red-900/40 text-red-100 border-red-500 shadow-sm' 
                                                : level === 'MEDIUM' ? 'bg-amber-700/40 text-amber-100 border-amber-500 shadow-sm'
                                                : 'bg-emerald-800/40 text-emerald-100 border-emerald-500 shadow-sm'
                                                : 'bg-slate-900 text-slate-500 border-transparent hover:bg-slate-800'}
                                        `}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        {/* Neuroplasticity / Recovery Rate */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Recovery Rate</span>
                            <div className="flex gap-1">
                                {[
                                    { label: 'Impaired', value: 0.01 },
                                    { label: 'Normal', value: 0.1 },
                                    { label: 'Fast', value: 0.25 }
                                ].map((opt) => (
                                    <button
                                        key={opt.label}
                                        onClick={() => { audioService.playClick(); setRecoverySpeed(opt.value); }}
                                        disabled={isSimulating}
                                        className={`
                                            px-3 py-1.5 rounded text-[10px] font-bold transition-all border
                                            ${Math.abs(recoverySpeed - opt.value) < 0.001
                                                ? 'bg-purple-900/40 text-purple-100 border-purple-500 shadow-sm'
                                                : 'bg-slate-900 text-slate-500 border-transparent hover:bg-slate-800'}
                                        `}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Bet Size */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Wager Amount</span>
                            <div className="flex gap-1 items-center">
                                {[1, 5, 10, 25, 50, 100].map((amt) => (
                                    <button
                                        key={amt}
                                        onClick={() => { audioService.playClick(); setBetAmount(amt); }}
                                        disabled={isSimulating}
                                        className={`
                                            w-10 py-1.5 rounded text-[10px] font-bold transition-all border
                                            ${betAmount === amt 
                                                ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-500/30 scale-110 z-10' 
                                                : 'bg-slate-900 text-slate-500 border-transparent hover:bg-slate-800'}
                                        `}
                                    >
                                        ${amt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-4">
                        {/* Keno Grid */}
                        <div className="flex-1 grid grid-cols-10 gap-1.5 p-4 bg-slate-950 rounded-xl border border-slate-800 select-none shadow-inner relative">
                             {/* Background subtle pattern */}
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>

                            {Array.from({ length: activeVariant.maxNum }, (_, i) => i + 1).map(num => {
                                const isSelected = selectedSpots.includes(num);
                                const isDrawn = kenoDrawnNumbers.includes(num);
                                const isHit = isSelected && isDrawn;
                                
                                return (
                                    <button
                                        key={num}
                                        onClick={() => toggleSpot(num)}
                                        disabled={isSimulating}
                                        className={`
                                            aspect-square flex items-center justify-center text-xs md:text-sm font-bold rounded transition-all duration-300 relative overflow-hidden
                                            ${isHit 
                                                ? 'bg-emerald-500 text-white scale-110 shadow-[0_0_15px_rgba(16,185,129,0.6)] z-10 border border-white/50' 
                                            : isDrawn 
                                                ? 'bg-slate-800/80 text-amber-500 border border-amber-500/40 scale-95'
                                            : isSelected 
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 border border-indigo-400/50' 
                                            : 'bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-300 border border-slate-700/50'}
                                        `}
                                    >
                                        {num}
                                        {isHit && <div className="absolute inset-0 bg-white/20 animate-ping rounded-lg"></div>}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Right: Payout Table & Actions */}
                        <div className="w-full lg:w-48 flex flex-col gap-4">
                            {/* Actions */}
                            <div className="flex flex-row lg:flex-col gap-2">
                                 <button 
                                    onClick={handleKenoStart}
                                    disabled={isSimulating || selectedSpots.length === 0 || balance < betAmount}
                                    className={`
                                        flex-1 py-3 rounded-lg font-bold text-sm transition-all shadow-xl text-white tracking-widest uppercase
                                        ${balance < betAmount 
                                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                            : isSimulating || selectedSpots.length === 0
                                                ? 'opacity-50 cursor-not-allowed bg-slate-700'
                                                : risk === 'HIGH' ? 'bg-gradient-to-r from-red-600 to-orange-600 shadow-red-900/30 hover:scale-[1.02]' 
                                                : risk === 'MEDIUM' ? 'bg-gradient-to-r from-amber-600 to-orange-600 shadow-amber-900/30 hover:scale-[1.02]' 
                                                : 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-900/30 hover:scale-[1.02]'}
                                    `}
                                >
                                    {isSimulating ? 'Drawing...' : balance < betAmount ? 'NO FUNDS' : 'PLAY'}
                                </button>
                                <button 
                                    onClick={handleQuickPick}
                                    disabled={isSimulating}
                                    className="flex-1 lg:flex-none py-2 bg-slate-800 text-blue-400 rounded-lg hover:bg-slate-700 disabled:opacity-50 text-[10px] font-bold uppercase tracking-wider border border-slate-700"
                                >
                                    Quick Pick
                                </button>
                                <button 
                                    onClick={() => { audioService.playClick(); setSelectedSpots([]); }}
                                    disabled={isSimulating}
                                    className="flex-1 lg:flex-none py-2 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 disabled:opacity-50 text-[10px] font-bold uppercase tracking-wider border border-slate-700"
                                >
                                    Clear
                                </button>
                            </div>

                            {/* Payouts */}
                            <div className="flex-1 bg-slate-950 rounded-lg border border-slate-800 flex flex-col overflow-hidden h-48 lg:h-auto">
                                <div className="bg-slate-900 p-2 text-[10px] font-bold text-center border-b border-slate-800 text-slate-400 uppercase tracking-widest">
                                    Payout Table
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
                                    {Object.keys(currentPayouts).length === 0 ? (
                                        <div className="flex h-full items-center justify-center text-[10px] text-slate-700 text-center italic px-4">
                                            Select numbers to view potential winnings
                                        </div>
                                    ) : (
                                        Object.entries(currentPayouts).map(([hit, mult]) => {
                                            const isHit = kenoDrawnNumbers.length > 0 && matches === parseInt(hit);
                                            const payout = mult * betAmount;
                                            return (
                                                <div 
                                                    key={hit} 
                                                    className={`flex justify-between items-center text-xs px-2 py-1.5 rounded ${isHit ? 'bg-emerald-900/60 text-emerald-400 font-bold border border-emerald-500/40 shadow-sm' : 'text-slate-500'}`}
                                                >
                                                    <span>{hit} hits</span>
                                                    <span className={isHit ? 'text-white' : 'text-slate-400'}>
                                                        ${payout >= 1000 ? (payout/1000).toFixed(1) + 'k' : payout}
                                                    </span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Provably Fair Quick Inputs */}
                    <div className="bg-slate-950/50 rounded border border-slate-800/50 p-3 text-[10px] flex flex-col md:flex-row gap-4 items-center">
                         <div className="flex-1 w-full">
                            <label className="block text-slate-500 text-[9px] font-bold uppercase mb-1">DAO Seed Hash (SHA256)</label>
                            <input 
                                type="text" 
                                value={serverSeedHash}
                                readOnly
                                className="w-full bg-slate-950 text-emerald-500/80 font-mono text-[9px] p-2 rounded border border-slate-800 select-all focus:outline-none"
                            />
                         </div>
                         <div className="flex-1 w-full">
                            <label className="block text-slate-500 text-[9px] font-bold uppercase mb-1">Client Seed</label>
                            <input 
                                type="text" 
                                value={clientSeed}
                                onChange={(e) => setClientSeed(e.target.value)}
                                disabled={isSimulating}
                                className="w-full bg-slate-950 text-white font-mono text-[9px] p-2 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                            />
                         </div>
                         <div className="flex-none">
                             <label className="block text-transparent text-[9px] font-bold uppercase mb-1">.</label>
                             <button 
                                onClick={onNavigateToFairness}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-bold"
                             >
                                 Verify
                             </button>
                         </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default ControlPanel;
