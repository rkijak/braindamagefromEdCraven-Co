
import React, { useState, useEffect, useCallback } from 'react';
import { 
  NeuroState, 
  BrainRegion, 
  SimulationAction, 
  HistoryPoint,
  RandomEvent
} from './types';
import { INITIAL_NEURO_STATE, RANDOM_EVENTS } from './constants';
import BrainViz from './components/BrainViz';
import NeuroChart from './components/NeuroChart';
import ControlPanel, { RiskLevel } from './components/ControlPanel';
import AnalysisPanel from './components/AnalysisPanel';
import SupportLocator from './components/SupportLocator';
import FairnessPanel from './components/FairnessPanel';
import BiologyPanel from './components/BiologyPanel';
import { analyzeBrainState } from './services/geminiService';
import { audioService } from './services/audioService';
import { generateServerSeed, generateKenoNumbers, sha256, KENO_VARIANTS, KenoVariantConfig } from './utils';

type AppTab = 'SIMULATION' | 'BIOLOGY' | 'FAIRNESS' | 'SUPPORT';

const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<AppTab>('SIMULATION');

  // Neuro State
  const [neuroState, setNeuroState] = useState<NeuroState>(INITIAL_NEURO_STATE);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [currentAction, setCurrentAction] = useState<SimulationAction>(SimulationAction.IDLE);
  const [activeRegion, setActiveRegion] = useState<BrainRegion | null>(null);
  const [quickAnalysis, setQuickAnalysis] = useState<string>('');
  const [simTimer, setSimTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [recoverySpeed, setRecoverySpeed] = useState<number>(0.1);
  
  // Keno & Provably Fair State
  const [balance, setBalance] = useState<number>(1000);
  const [kenoDrawn, setKenoDrawn] = useState<number[]>([]);
  const [activeEvent, setActiveEvent] = useState<RandomEvent | null>(null);
  const [serverSeed, setServerSeed] = useState<string>('');
  const [serverSeedHash, setServerSeedHash] = useState<string>('');
  const [clientSeed, setClientSeed] = useState<string>('');
  const [nonce, setNonce] = useState<number>(0);
  const [winStreak, setWinStreak] = useState<number>(0);

  // Initialize Logic
  useEffect(() => {
    setHistory([{ ...INITIAL_NEURO_STATE, time: 0 }]);
    initializeSeeds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeSeeds = async () => {
      const newServerSeed = await generateServerSeed();
      const hash = await sha256(newServerSeed);
      setServerSeed(newServerSeed);
      setServerSeedHash(hash);
      
      // Random client seed
      const randomClient = Math.random().toString(36).substring(2, 15);
      setClientSeed(randomClient);
  };

  const handleRotateSeed = async () => {
    // Generate NEW seed, resetting nonce to 0 for the new chain
    const newServerSeed = await generateServerSeed();
    const hash = await sha256(newServerSeed);
    setServerSeed(newServerSeed);
    setServerSeedHash(hash);
    setNonce(0);
  };

  // AI Analysis Trigger
  const triggerAIAnalysis = useCallback(async (state: NeuroState, action: SimulationAction, extraContext: string = '') => {
    const recentHistory = history.slice(-5).map(h => `T${h.time}: Dopa ${h.dopamine.toFixed(0)}`).join(', ');
    const fullContext = `${extraContext} ${recentHistory}`;
    const analysis = await analyzeBrainState(state, action, fullContext);
    setQuickAnalysis(analysis);
  }, [history]);

  // Keno Simulation Logic
  const handleKenoPlay = async (selected: number[], risk: RiskLevel, userClientSeed: string, betAmount: number, variantId: string) => {
    if (balance < betAmount) {
        audioService.playLoss(); // Error sound
        alert("Insufficient funds! Resetting balance for simulation.");
        setBalance(1000);
        return;
    }

    // 1. Initialize Audio & UI
    audioService.resume();
    audioService.playClick(); 
    setCurrentAction(SimulationAction.ANTICIPATION);
    setKenoDrawn([]); 
    setActiveEvent(null);
    setBalance(prev => prev - betAmount); // Deduct bet

    // 2. Risk Parameters
    const riskMultipliers = {
        'LOW': { dopamine: 15, cost: 5, winMult: 0.5, crashMult: 0.5 },
        'MEDIUM': { dopamine: 35, cost: 15, winMult: 1.0, crashMult: 1.0 },
        'HIGH': { dopamine: 70, cost: 40, winMult: 2.5, crashMult: 2.0 },
    };
    const params = riskMultipliers[risk];
    
    // Look up Variant
    const variant = KENO_VARIANTS[variantId] || KENO_VARIANTS['keno_40'];

    // Scale effects by Bet Amount (normalized around $10)
    // $1 bet = 0.1x scale, $100 bet = 10x scale
    const betScale = Math.max(betAmount / 10, 0.5); 
    
    // Streak Anticipation Bonus
    const streakBonus = winStreak > 1 ? winStreak * 5 : 0;

    // 3. Anticipation Dopamine Spike (Higher bet = Higher Anticipation)
    setNeuroState(prev => {
        const newState = {
            ...prev,
            dopamine: prev.dopamine + params.dopamine + (betScale * 3) + streakBonus, 
            glutamate: prev.glutamate + (params.cost) + (betScale * 2), // More anxiety with higher stakes
        };
        const streakMsg = winStreak > 1 ? `User is on a ${winStreak} game HOT STREAK. Dopamine levels elevated.` : '';
        triggerAIAnalysis(newState, SimulationAction.ANTICIPATION, `Playing ${variant.name} (Risk: ${risk}, Bet: $${betAmount}). ${streakMsg} High stakes triggering glutamate spike...`);
        return newState;
    });

    // Start Suspense Audio
    setTimeout(() => {
        audioService.startSuspense();
    }, 200);

    // 4. Provably Fair Number Generation (Async)
    // We generate numbers upfront but reveal them sequentially
    const drawnNumbers = await generateKenoNumbers(serverSeed, userClientSeed, nonce, variant.maxNum, variant.drawCount);
    
    // Increment Nonce for next round
    setNonce(prev => prev + 1);

    // 5. Sequential Reveal Animation
    let currentDrawCount = 0;
    const startDelay = 1500;
    const revealSpeed = variant.drawCount > 10 ? 200 : 300; // Faster for more numbers
    
    const drawTimer = setTimeout(() => {
        const intervalId = setInterval(() => {
            currentDrawCount++;
            
            // Get next number
            const nextNum = drawnNumbers[currentDrawCount - 1];
            setKenoDrawn(prev => [...prev, nextNum]);

            // Audio Effect
            if (selected.includes(nextNum)) {
                audioService.playHit(); // DING!
            } else {
                audioService.playDrawSound(); // Pop
            }

            // Check if finished
            if (currentDrawCount >= variant.drawCount) {
                clearInterval(intervalId);
                audioService.stopSuspense();
                finishKenoRound(selected, drawnNumbers, params, betAmount, betScale, variant);
            }

        }, revealSpeed); 
    }, startDelay);

    setSimTimer(drawTimer);
  };

  const finishKenoRound = (selected: number[], drawn: number[], params: any, betAmount: number, betScale: number, variant: KenoVariantConfig) => {
      const matches = selected.filter(s => drawn.includes(s)).length;
      
      // Look up Paytable
      const payTableForSpots = variant.paytable[selected.length] || {};
      const multiplier = payTableForSpots[matches] || 0;
      const payout = multiplier * betAmount;

      const isWin = multiplier > 0;
      const resultAction = isWin ? SimulationAction.WIN : SimulationAction.LOSS;
      setCurrentAction(resultAction);

      // Financial Transaction
      if (payout > 0) {
          setBalance(prev => prev + payout);
      }

      // Final Audio
      if (isWin) {
          audioService.playWin(Math.min(multiplier / 2, 2)); 
      } else {
          audioService.playLoss();
      }
      
      // Streak Logic Update
      let currentStreak = winStreak;
      if (isWin) {
          currentStreak += 1;
          setWinStreak(currentStreak);
      } else {
          currentStreak = 0;
          setWinStreak(0);
      }

      setNeuroState(prev => {
          let newState: NeuroState;
          if (isWin) {
              const baseReward = 20;
              // SCALED REWARD: Higher multiplier = exponentially higher spike
              // Add betScale influence to reward intensity
              const winValueScale = (multiplier * betAmount) / 10; // Normalized win value
              // Streak adds cumulative dopamine boost
              const streakDopamine = Math.min(currentStreak * 10, 50); 
              
              const dopamineHit = Math.min(baseReward + (multiplier * params.winMult * 2) + (winValueScale * 2) + streakDopamine, 280);
              
              newState = {
                  ...prev,
                  dopamine: prev.dopamine + dopamineHit,
                  serotonin: prev.serotonin + 15,
                  tolerance: Math.min(prev.tolerance + 0.04 + (betScale * 0.01), 0.98), 
                  glutamate: prev.glutamate + 20 + (multiplier > 10 ? 50 : 0) + (betScale * 2), // Excitement
              };
          } else {
              // Loss intensity scales with money lost
              const crash = 40 * params.crashMult;
              let stressSpike = (30 * params.crashMult) + (betScale * 5); // Losing $100 hurts more than $1
              
              // STREAK CRASH: If user was on a streak (streak was > 0 before this loss), the crash is worse
              if (winStreak >= 2) {
                   stressSpike += (winStreak * 15); // Disappointment factor
              }

              newState = {
                  ...prev,
                  // If crashing from a streak, dopamine drops even lower than usual
                  dopamine: Math.max(prev.dopamine - crash - (winStreak > 1 ? 30 : 0), 10),
                  cortisol: prev.cortisol + stressSpike,
                  glutamate: matches > 0 ? prev.glutamate + 20 : prev.glutamate - 10,
                  tolerance: Math.min(prev.tolerance + 0.01, 0.95),
              };
          }
          const streakContext = winStreak > 1 && !isWin ? `STREAK BROKEN! User lost after ${winStreak} wins. Expect massive dopamine crash.` : '';
          triggerAIAnalysis(newState, resultAction, `Keno Result: ${matches}/${selected.length} matches. Bet: $${betAmount}. Payout: $${payout}. ${streakContext}`);
          return newState;
      });

      // Recovery Timer
      const recoveryTimer = setTimeout(() => {
          setCurrentAction(SimulationAction.IDLE);
          setSimTimer(null);
      }, 4000);
      setSimTimer(recoveryTimer);
  };

  // General Action Handler
  const handleAction = (action: SimulationAction) => {
    audioService.playClick();
    if (action === SimulationAction.ANTICIPATION) {
      setCurrentAction(action);
      setKenoDrawn([]);
      setActiveEvent(null);
      setNeuroState(prev => ({
            ...prev,
            dopamine: prev.dopamine + 30,
            glutamate: prev.glutamate + 10,
      }));
      setTimeout(() => setCurrentAction(SimulationAction.IDLE), 2000);
    } 
    else if (action === SimulationAction.WITHDRAWAL) {
        setCurrentAction(action);
        setKenoDrawn([]);
        setActiveEvent(null);
        setNeuroState(prev => {
            const newState = {
                ...prev,
                dopamine: 15,
                serotonin: 15,
                cortisol: 90,
                glutamate: 75,
            };
            triggerAIAnalysis(newState, action, "User chose to abstain. Triggering withdrawal symptoms.");
            return newState;
        });
        
        const recoveryTimer = setTimeout(() => {
            setCurrentAction(SimulationAction.IDLE);
             setSimTimer(null);
        }, 4000);
        setSimTimer(recoveryTimer);
    }
  };

  // Heartbeat Loop
  useEffect(() => {
    const interval = setInterval(() => {
      let eventOccurred = false;
      if (currentAction === SimulationAction.IDLE && !activeEvent && Math.random() < 0.03) {
          const randomEvent = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
          setActiveEvent(randomEvent);
          eventOccurred = true;

          if (randomEvent.type === 'NEGATIVE') audioService.playLoss();

          setNeuroState(prev => {
              const newState = randomEvent.effect(prev);
              triggerAIAnalysis(newState, SimulationAction.RANDOM_EVENT, `Random Life Event occurred: "${randomEvent.title}".`);
              return newState;
          });
          setTimeout(() => setActiveEvent(null), randomEvent.duration);
      }

      if (!eventOccurred) {
        setNeuroState(prev => {
            const baselineDopamine = 50 - (prev.tolerance * 20);
            const baselineCortisol = 20 + (prev.tolerance * 15);
            const baselineSerotonin = 50 - (prev.tolerance * 10);
            
            // Dynamic decay rate based on recovery setting
            const decay = (current: number, target: number) => current + (target - current) * recoverySpeed;

            return {
            ...prev,
            dopamine: decay(prev.dopamine, baselineDopamine),
            cortisol: decay(prev.cortisol, baselineCortisol),
            glutamate: decay(prev.glutamate, 40),
            serotonin: decay(prev.serotonin, baselineSerotonin),
            };
        });
      }

      setHistory(prev => {
        const newTime = prev.length > 0 ? prev[prev.length - 1].time + 1 : 0;
        return [...prev, { ...neuroState, time: newTime }].slice(-50);
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [neuroState.tolerance, neuroState.dopamine, neuroState.cortisol, currentAction, activeEvent, triggerAIAnalysis, recoverySpeed]); 

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans relative">
      
      {/* Toast */}
      {activeEvent && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in-down w-[90%] md:w-auto">
            <div className={`
                flex flex-col items-center p-4 rounded-xl shadow-2xl border-2 backdrop-blur-md
                ${activeEvent.type === 'POSITIVE' 
                    ? 'bg-emerald-900/80 border-emerald-500 text-emerald-100' 
                    : 'bg-red-900/80 border-red-500 text-red-100'}
            `}>
                <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg">{activeEvent.title}</h3>
                </div>
                <p className="text-sm font-medium opacity-90 text-center">{activeEvent.description}</p>
            </div>
        </div>
      )}

      {/* Navbar */}
      <header className="flex-none h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 hidden sm:block">
                NeuroGamble
            </h1>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 ml-4 overflow-x-auto">
                {(['SIMULATION', 'BIOLOGY', 'FAIRNESS', 'SUPPORT'] as AppTab[]).map(tab => (
                    <button
                        key={tab}
                        onClick={() => { audioService.playClick(); setActiveTab(tab); }}
                        className={`
                            px-4 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap
                            ${activeTab === tab ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}
                        `}
                    >
                        {tab}
                    </button>
                ))}
            </nav>
        </div>

        <div className="flex items-center gap-4">
            <div className="flex flex-col items-end mr-2">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Balance</span>
                <span className={`text-lg font-mono font-bold ${balance < 50 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                    ${balance.toLocaleString()}
                </span>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full relative">
        
        {/* SIMULATION VIEW */}
        {activeTab === 'SIMULATION' && (
            <div className="flex flex-col p-2 md:p-4 gap-4 max-w-7xl mx-auto w-full h-full">
                {/* Top Section: Brain & Chart */}
                <div className="flex flex-col lg:flex-row gap-4 flex-none">
                    <div className="flex-1 h-[250px] lg:h-[300px] relative w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-xl">
                        <BrainViz 
                            state={neuroState} 
                            action={currentAction === SimulationAction.RANDOM_EVENT ? SimulationAction.IDLE : currentAction} 
                            onRegionClick={setActiveRegion}
                            activeRegion={activeRegion}
                        />
                        {activeRegion && (
                            <div className="absolute top-4 right-4 w-64 bg-slate-900/95 backdrop-blur border border-slate-600 p-3 rounded-lg shadow-xl z-20 animate-fade-in">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="font-bold text-white text-sm">{activeRegion.name}</h4>
                                    <button onClick={() => setActiveRegion(null)} className="text-slate-400 hover:text-white">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                    </button>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">{activeRegion.description}</p>
                            </div>
                        )}
                    </div>
                    <div className="lg:w-1/3 h-[250px] lg:h-[300px]">
                        <NeuroChart data={history} />
                    </div>
                </div>

                {/* Middle Section: Big Keno Board */}
                <div className="flex-none pb-20">
                    <ControlPanel 
                        onAction={handleAction} 
                        onKenoPlay={handleKenoPlay}
                        isSimulating={currentAction !== SimulationAction.IDLE}
                        tolerance={neuroState.tolerance}
                        kenoDrawnNumbers={kenoDrawn}
                        serverSeedHash={serverSeedHash}
                        clientSeed={clientSeed}
                        setClientSeed={setClientSeed}
                        nonce={nonce}
                        balance={balance}
                        onNavigateToFairness={() => setActiveTab('FAIRNESS')}
                        winStreak={winStreak}
                        recoverySpeed={recoverySpeed}
                        setRecoverySpeed={setRecoverySpeed}
                    />
                </div>
            </div>
        )}

        {/* BIOLOGY VIEW */}
        {activeTab === 'BIOLOGY' && (
            <BiologyPanel state={neuroState} />
        )}

        {/* FAIRNESS VIEW */}
        {activeTab === 'FAIRNESS' && (
            <div className="h-full overflow-y-auto">
                <FairnessPanel 
                    serverSeedHash={serverSeedHash}
                    clientSeed={clientSeed}
                    setClientSeed={setClientSeed}
                    nonce={nonce}
                    serverSeed={serverSeed}
                    onRotateSeed={handleRotateSeed}
                />
            </div>
        )}

        {/* SUPPORT VIEW */}
        {activeTab === 'SUPPORT' && (
            <div className="p-4 max-w-4xl mx-auto">
                <SupportLocator />
            </div>
        )}

      </main>

      {/* Compact Analysis Footer (Only visible on Simulation Tab) */}
      {activeTab === 'SIMULATION' && (
        <AnalysisPanel 
            quickAnalysis={quickAnalysis} 
            currentState={neuroState}
            isSimulating={currentAction !== SimulationAction.IDLE}
        />
      )}
    </div>
  );
};

export default App;
