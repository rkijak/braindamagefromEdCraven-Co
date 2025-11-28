import React, { useEffect, useState } from 'react';
import { NeuroState } from '../types';
import { explainNeuroInteraction } from '../services/geminiService';

interface BiologyPanelProps {
  state: NeuroState;
}

const BiologyPanel: React.FC<BiologyPanelProps> = ({ state }) => {
  const [explanation, setExplanation] = useState<string>("Analyzing synaptic pathways...");

  useEffect(() => {
    let mounted = true;
    const fetchExplanation = async () => {
      const text = await explainNeuroInteraction(state);
      if (mounted) setExplanation(text);
    };
    
    // Debounce the call slightly to avoid spamming on every tick, but keep it responsive
    const timeout = setTimeout(fetchExplanation, 1000);
    return () => {
        mounted = false;
        clearTimeout(timeout);
    };
  }, [state.dopamine > 80, state.cortisol > 60, state.glutamate > 60]); // Only re-fetch on significant state shifts or use a timer

  // --- SVG Logic ---
  // Coordinates for the triangle
  const top = { x: 400, y: 100 };   // Dopamine
  const left = { x: 200, y: 400 };  // Cortisol
  const right = { x: 600, y: 400 }; // Glutamate

  // Helper to determine path style based on biological relationship strength
  const getPathStyle = (sourceVal: number, targetVal: number, type: 'excitatory' | 'inhibitory') => {
    const strength = (sourceVal + targetVal) / 2;
    const width = Math.max(2, strength / 15);
    const opacity = Math.min(1, strength / 50 + 0.2);
    
    let color = '#475569'; // default slate
    let animSpeed = '10s';

    if (type === 'excitatory') {
        if (strength > 80) { color = '#ef4444'; animSpeed = '0.5s'; } // Intense Red
        else if (strength > 50) { color = '#f59e0b'; animSpeed = '1s'; } // Amber
    } else {
        // Inhibitory (Cortisol -> Dopamine blunting)
        if (sourceVal > 60) { color = '#94a3b8'; animSpeed = '5s'; } // Slate
    }

    return { width, color, opacity, animSpeed };
  };

  // 1. Dopamine -> Glutamate (Reinforcement Learning)
  const da_glu = getPathStyle(state.dopamine, state.glutamate, 'excitatory');
  
  // 2. Glutamate -> Dopamine (Craving Trigger)
  const glu_da = getPathStyle(state.glutamate, state.dopamine, 'excitatory');

  // 3. Cortisol -> Glutamate (Stress-Induced Excitotoxicity)
  const cort_glu = getPathStyle(state.cortisol, state.glutamate, 'excitatory');

  // 4. Cortisol -> Dopamine (Reward Deficiency/Blunting)
  const cort_da = getPathStyle(state.cortisol, state.dopamine, 'inhibitory');

  return (
    <div className="flex flex-col items-center h-full w-full max-w-5xl mx-auto p-4 animate-fade-in">
        
        {/* Explanation Header */}
        <div className="w-full bg-slate-900 border border-slate-800 p-6 rounded-xl mb-6 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
             <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                Live Synaptic Analysis
             </h2>
             <p className="text-lg md:text-xl text-slate-200 font-light leading-relaxed">
                "{explanation}"
             </p>
        </div>

        {/* Interaction Diagram */}
        <div className="relative w-full aspect-[16/9] md:aspect-[2/1] bg-slate-950 rounded-xl border border-slate-900 shadow-inner overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 800 500">
                <defs>
                    <marker id="arrowhead-exc" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#f59e0b" />
                    </marker>
                    <marker id="arrowhead-inh" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
                    </marker>
                    <marker id="arrowhead-stress" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                    </marker>
                    <filter id="glow-node">
                        <feGaussianBlur stdDeviation="5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* --- CONNECTIONS --- */}
                
                {/* Cortisol -> Glutamate (Stress driving Craving/Anxiety) */}
                <path 
                    d={`M ${left.x + 40},${left.y} Q 400,450 ${right.x - 40},${right.y}`}
                    fill="none"
                    stroke={cort_glu.color}
                    strokeWidth={cort_glu.width}
                    opacity={cort_glu.opacity}
                    markerEnd="url(#arrowhead-stress)"
                    strokeDasharray="10,5"
                >
                     <animate attributeName="stroke-dashoffset" from="100" to="0" dur={cort_glu.animSpeed} repeatCount="indefinite" />
                </path>
                <text x="400" y="440" textAnchor="middle" fill={cort_glu.color} className="text-xs font-bold uppercase tracking-widest opacity-70">Stress Excitotoxicity</text>

                {/* Dopamine <-> Glutamate (The Addiction Loop) */}
                {/* DA -> GLU */}
                <path 
                    d={`M ${top.x + 20},${top.y + 40} Q 550,250 ${right.x - 20},${right.y - 40}`}
                    fill="none"
                    stroke={da_glu.color}
                    strokeWidth={da_glu.width}
                    opacity={da_glu.opacity}
                    markerEnd="url(#arrowhead-exc)"
                    strokeDasharray="5,5"
                >
                    <animate attributeName="stroke-dashoffset" from="0" to="-100" dur={da_glu.animSpeed} repeatCount="indefinite" />
                </path>
                
                {/* GLU -> DA */}
                <path 
                    d={`M ${right.x - 40},${right.y - 40} Q 450,250 ${top.x + 40},${top.y + 40}`}
                    fill="none"
                    stroke={glu_da.color}
                    strokeWidth={glu_da.width}
                    opacity={glu_da.opacity}
                    markerEnd="url(#arrowhead-exc)"
                    strokeDasharray="5,5"
                >
                    <animate attributeName="stroke-dashoffset" from="100" to="0" dur={glu_da.animSpeed} repeatCount="indefinite" />
                </path>
                <text x="620" y="250" textAnchor="middle" fill="#fbbf24" className="text-xs font-bold uppercase tracking-widest opacity-70 rotate-45">Reinforcement / Craving</text>


                {/* Cortisol -> Dopamine (The Blunting Effect) */}
                <path 
                    d={`M ${left.x + 20},${left.y - 40} Q 250,200 ${top.x - 40},${top.y + 40}`}
                    fill="none"
                    stroke={cort_da.color}
                    strokeWidth={cort_da.width}
                    opacity={cort_da.opacity}
                    markerEnd="url(#arrowhead-inh)"
                    strokeDasharray="2,2"
                />
                <text x="220" y="250" textAnchor="middle" fill="#94a3b8" className="text-xs font-bold uppercase tracking-widest opacity-70 -rotate-45">Reward Blunting</text>


                {/* --- NODES --- */}
                
                {/* Dopamine (Top) */}
                <g filter="url(#glow-node)">
                    <circle cx={top.x} cy={top.y} r={state.dopamine / 2 + 20} className="fill-emerald-900 stroke-emerald-500 stroke-2 transition-all duration-500" />
                    <text x={top.x} y={top.y} dy={5} textAnchor="middle" className="fill-white font-bold text-sm">DOPAMINE</text>
                    <text x={top.x} y={top.y + 25} textAnchor="middle" className="fill-emerald-400 text-xs">Reward / Motivation</text>
                </g>

                {/* Cortisol (Left) */}
                <g filter="url(#glow-node)">
                    <circle cx={left.x} cy={left.y} r={state.cortisol / 2 + 20} className="fill-red-900 stroke-red-500 stroke-2 transition-all duration-500" />
                    <text x={left.x} y={left.y} dy={5} textAnchor="middle" className="fill-white font-bold text-sm">CORTISOL</text>
                    <text x={left.x} y={left.y + 25} textAnchor="middle" className="fill-red-400 text-xs">Stress / Withdrawal</text>
                </g>

                {/* Glutamate (Right) */}
                <g filter="url(#glow-node)">
                    <circle cx={right.x} cy={right.y} r={state.glutamate / 2 + 20} className="fill-amber-900 stroke-amber-500 stroke-2 transition-all duration-500" />
                    <text x={right.x} y={right.y} dy={5} textAnchor="middle" className="fill-white font-bold text-sm">GLUTAMATE</text>
                    <text x={right.x} y={right.y + 25} textAnchor="middle" className="fill-amber-400 text-xs">Salience / Memory</text>
                </g>

            </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 w-full text-center">
             <div className="bg-slate-900 p-4 rounded border border-slate-800">
                 <h4 className="text-emerald-500 font-bold mb-1">Dopamine</h4>
                 <p className="text-xs text-slate-400">Drives the "anticipation" high. Chronic spikes lead to tolerance (receptors shut down), requiring larger bets to feel the same rush.</p>
             </div>
             <div className="bg-slate-900 p-4 rounded border border-slate-800">
                 <h4 className="text-red-500 font-bold mb-1">Cortisol</h4>
                 <p className="text-xs text-slate-400">The stress hormone. Spikes during losses and withdrawal. High cortisol blunts dopamine (making wins feel less good) and kills PFC cells (loss of control).</p>
             </div>
             <div className="bg-slate-900 p-4 rounded border border-slate-800">
                 <h4 className="text-amber-500 font-bold mb-1">Glutamate</h4>
                 <p className="text-xs text-slate-400">The primary excitatory messenger. It "locks in" the memory of the win. Imbalance causes the "itchy," restless anxiety of cravings.</p>
             </div>
        </div>
    </div>
  );
};

export default BiologyPanel;