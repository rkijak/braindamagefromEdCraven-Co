import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { HistoryPoint } from '../types';

interface NeuroChartProps {
  data: HistoryPoint[];
}

const NeuroChart: React.FC<NeuroChartProps> = ({ data }) => {
  // We only want to show the last 20-30 data points to keep it "live"
  const visibleData = data.slice(-30);

  return (
    <div className="w-full h-48 md:h-64 bg-slate-900/50 rounded-xl p-4 border border-slate-800">
      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Neurotransmitter Levels (Live)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={visibleData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
          <XAxis dataKey="time" hide />
          <YAxis domain={[0, 150]} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} 
            itemStyle={{ fontSize: '12px' }}
            labelStyle={{ display: 'none' }}
          />
          <Line 
            type="monotone" 
            dataKey="dopamine" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false} 
            animationDuration={300} 
            name="Dopamine"
          />
          <Line 
            type="monotone" 
            dataKey="cortisol" 
            stroke="#ef4444" 
            strokeWidth={2} 
            dot={false} 
            animationDuration={300} 
            name="Cortisol"
          />
          <Line 
            type="monotone" 
            dataKey="glutamate" 
            stroke="#f59e0b" 
            strokeWidth={1} 
            strokeDasharray="5 5"
            dot={false} 
            animationDuration={300} 
            name="Glutamate"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-4 justify-center mt-2 text-xs">
        <div className="flex items-center gap-1">
            <div className="w-3 h-1 bg-emerald-500 rounded-full"></div>
            <span className="text-emerald-400">Dopamine (Reward)</span>
        </div>
        <div className="flex items-center gap-1">
            <div className="w-3 h-1 bg-red-500 rounded-full"></div>
            <span className="text-red-400">Cortisol (Stress)</span>
        </div>
        <div className="flex items-center gap-1">
            <div className="w-3 h-1 bg-amber-500 rounded-full"></div>
            <span className="text-amber-400">Glutamate (Memory/Drive)</span>
        </div>
      </div>
    </div>
  );
};

export default NeuroChart;