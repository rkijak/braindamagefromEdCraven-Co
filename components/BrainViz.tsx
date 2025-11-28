import React from 'react';
import { BrainRegion, NeuroState, SimulationAction } from '../types';
import { BRAIN_REGIONS } from '../constants';

interface BrainVizProps {
  state: NeuroState;
  action: SimulationAction;
  onRegionClick: (region: BrainRegion) => void;
  activeRegion: BrainRegion | null;
}

const BrainViz: React.FC<BrainVizProps> = ({ state, action, onRegionClick, activeRegion }) => {
  
  // Calculate glow intensity based on state and action
  const getRegionColor = (region: BrainRegion) => {
    let intensity = 0.3;
    let color = 'fill-slate-700';
    
    // Logic to highlight regions based on simulation state
    if (action === SimulationAction.ANTICIPATION) {
      if (region.id === 'striatum' || region.id === 'vta') {
        intensity = 0.8 + (state.dopamine / 200);
        color = 'fill-amber-500';
      }
    } else if (action === SimulationAction.WIN) {
      if (region.id === 'striatum' || region.id === 'vta') {
        intensity = 1.0;
        color = 'fill-emerald-500';
      } else if (region.id === 'hippocampus') {
        intensity = 0.7;
        color = 'fill-blue-500';
      }
    } else if (action === SimulationAction.LOSS) {
      if (region.id === 'amygdala') {
        intensity = 0.8 + (state.cortisol / 100);
        color = 'fill-red-600';
      } else if (region.id === 'pfc') {
        intensity = 0.1; // PFC shuts down significantly
        color = 'fill-slate-800';
      }
    } else if (action === SimulationAction.WITHDRAWAL) {
      if (region.id === 'amygdala') {
        intensity = 0.8;
        color = 'fill-red-900';
      }
      if (region.id === 'striatum') {
        intensity = 0.1; // Hypoactive
        color = 'fill-slate-900';
      }
    }

    if (activeRegion?.id === region.id) {
      color = 'fill-indigo-500';
      intensity = 1;
    }

    return { color, intensity };
  };

  // Determine the dominant biological interaction text
  const getSynapticStatus = () => {
    if (action === SimulationAction.WIN) return { title: "DOPAMINE FLOOD", desc: "Reward pathway hyperactive. Reinforcing behavior.", color: "text-emerald-400" };
    if (action === SimulationAction.LOSS) return { title: "STRESS BLOCKADE", desc: "Cortisol inhibiting Prefrontal Cortex. Logic impaired.", color: "text-red-400" };
    if (action === SimulationAction.ANTICIPATION) return { title: "GLUTAMATE SURGE", desc: "High salience. Craving loop active.", color: "text-amber-400" };
    if (action === SimulationAction.WITHDRAWAL) return { title: "NEUROCHEMICAL CRASH", desc: "Depleted Serotonin & Dopamine. High Anxiety.", color: "text-purple-400" };
    return { title: "HOMEOSTASIS", desc: "Baseline neural activity.", color: "text-slate-400" };
  };

  const status = getSynapticStatus();

  return (
    <div className="relative w-full h-full min-h-[400px] flex items-center justify-center bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-inner">
      <svg viewBox="0 0 800 600" className="w-full h-full max-w-4xl opacity-90">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="15" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker id="arrow-flow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#fff" opacity="0.5" />
          </marker>
        </defs>
        
        {/* Abstract Brain Outline */}
        <path 
          d="M 250,500 C 150,500 100,400 100,300 C 100,150 250,50 400,50 C 550,50 700,150 700,300 C 700,450 600,550 450,550 L 350,550"
          fill="none"
          stroke="#1e293b"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Brain Stem */}
        <path d="M 350,550 C 350,600 450,600 450,550" stroke="#1e293b" strokeWidth="4" fill="none" />
        <circle cx="550" cy="480" r="60" className="fill-slate-800 stroke-slate-700 stroke-2" />

        {/* --- DYNAMIC PATHWAYS --- */}

        {/* 1. REWARD PATHWAY (VTA -> Striatum) */}
        {/* Active: Anticipation, Win */}
        <path 
          d="M 450,420 Q 400,350 380,330" 
          fill="none" 
          stroke={action === 'WIN' ? '#10b981' : action === 'ANTICIPATION' ? '#f59e0b' : '#334155'} 
          strokeWidth={action === 'WIN' ? 6 : action === 'ANTICIPATION' ? 4 : 1}
          strokeDasharray="10,5"
          className="transition-all duration-500"
        >
          {(action === 'WIN' || action === 'ANTICIPATION') && (
            <animate attributeName="stroke-dashoffset" from="100" to="0" dur="0.5s" repeatCount="indefinite" />
          )}
        </path>

        {/* 2. EXECUTIVE CONTROL (PFC -> Striatum) */}
        {/* Active: Idle. Weakens: Loss (Cortisol block), Withdrawal */}
        <path 
          d="M 200,200 Q 300,250 400,350"
          fill="none"
          stroke={state.cortisol > 60 ? '#ef4444' : '#6366f1'} 
          strokeWidth={state.cortisol > 60 ? 1 : 3}
          opacity={state.cortisol > 60 ? 0.3 : 0.8}
          strokeDasharray="5,5"
        />

        {/* 3. STRESS HIJACK (Amygdala -> PFC) */}
        {/* Active: Loss, Withdrawal. Inhibits PFC. */}
        {state.cortisol > 40 && (
          <path 
            d="M 430,380 Q 300,300 200,200"
            fill="none"
            stroke="#dc2626"
            strokeWidth={state.cortisol / 20}
            strokeDasharray="4,4"
          >
             <animate attributeName="stroke-dashoffset" from="50" to="0" dur="1s" repeatCount="indefinite" />
          </path>
        )}

        {/* 4. MEMORY/CRAVING (Hippocampus -> Striatum) */}
        {/* Active: Anticipation, Win */}
        <path 
            d="M 480,330 L 400,350"
            fill="none"
            stroke={state.glutamate > 60 ? '#f59e0b' : '#334155'}
            strokeWidth={state.glutamate > 60 ? 3 : 1}
        />

        {/* Regions */}
        {BRAIN_REGIONS.map((region) => {
          const { color, intensity } = getRegionColor(region);
          return (
            <g 
              key={region.id} 
              onClick={() => onRegionClick(region)}
              className="cursor-pointer transition-all duration-300 hover:scale-110"
              style={{ opacity: intensity }}
            >
              <circle 
                cx={region.x} 
                cy={region.y} 
                r={region.r} 
                className={`${color} stroke-white stroke-2`}
                filter={intensity > 0.6 ? "url(#glow)" : ""}
              />
              <text 
                x={region.x} 
                y={region.y} 
                dy={4}
                textAnchor="middle" 
                className="fill-white text-[10px] font-bold pointer-events-none select-none uppercase tracking-wider"
                style={{ textShadow: '0px 0px 4px rgba(0,0,0,0.8)' }}
              >
                {region.id}
              </text>
            </g>
          );
        })}
      </svg>
      
      {/* Legend / Info Overlay */}
      <div className="absolute top-4 left-4 text-slate-400 text-sm pointer-events-none">
        <h3 className="font-bold text-slate-200">Interactive Brain Map</h3>
        <p className="text-[10px] opacity-70">Visualizing real-time neural activity</p>
      </div>

      {/* Synaptic Status HUD */}
      <div className="absolute top-4 right-4 text-right pointer-events-none animate-fade-in">
        <h3 className={`text-xs font-bold uppercase tracking-widest mb-1 ${status.color}`}>
          {status.title}
        </h3>
        <p className="text-[10px] text-slate-400 max-w-[150px] leading-tight">
          {status.desc}
        </p>
      </div>

      {action !== SimulationAction.IDLE && (
         <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur px-4 py-2 rounded border border-slate-700 pointer-events-none">
           <span className="text-[10px] uppercase tracking-widest text-slate-500 block mb-1">Current Phase</span>
           <div className={`text-xl font-bold ${
             action === 'WIN' ? 'text-emerald-400' : 
             action === 'LOSS' ? 'text-red-400' : 
             action === 'ANTICIPATION' ? 'text-amber-400' : 
             action === 'WITHDRAWAL' ? 'text-purple-400' : 'text-slate-200'
           }`}>
             {action}
           </div>
         </div>
      )}
    </div>
  );
};

export default BrainViz;