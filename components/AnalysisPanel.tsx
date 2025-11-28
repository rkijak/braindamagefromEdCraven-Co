
import React, { useState, useRef, useEffect } from 'react';
import { getDeepThinkingAnalysis } from '../services/geminiService';
import { NeuroState } from '../types';

interface AnalysisPanelProps {
  quickAnalysis: string;
  currentState: NeuroState;
  isSimulating: boolean;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ quickAnalysis, currentState, isSimulating }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleDeepDive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsThinking(true);
    setAnswer(null);
    const response = await getDeepThinkingAnalysis(question, currentState);
    setAnswer(response);
    setIsThinking(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [answer]);

  return (
    <div className={`
        flex-none bg-slate-950 border-t border-slate-800 transition-all duration-300 ease-in-out
        ${isExpanded ? 'h-96' : 'h-14'}
    `}>
        {/* Header / Minimized View */}
        <div 
            className="h-14 px-4 flex items-center justify-between cursor-pointer hover:bg-slate-900 transition-colors"
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="flex items-center gap-3 overflow-hidden">
                <div className={`p-1.5 rounded-md ${isSimulating ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M3 12h.01"/><path d="M21 12h.01"/><path d="M12 21v.01"/><path d="M12 3v.01"/><path d="M20.5 8.3a4 4 0 1 0-5.3-5.3"/><path d="M8.8 3.5a4 4 0 1 0-5.3 5.3"/><path d="M3.5 15.2a4 4 0 1 0 5.3 5.3"/><path d="M15.2 20.5a4 4 0 1 0 5.3-5.3"/></svg>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Neural Intelligence</span>
                    <span className="text-xs text-slate-300 truncate max-w-screen-md">
                        {quickAnalysis || "Waiting for signal..."}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 {isThinking && <span className="text-xs text-purple-400 animate-pulse">Thinking...</span>}
                 <button className="text-slate-500 hover:text-white">
                    {isExpanded ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
                    )}
                 </button>
            </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
            <div className="h-[calc(100%-3.5rem)] flex flex-col p-4 bg-slate-900/50">
                 <div ref={scrollRef} className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2">
                     <div className="bg-slate-950 p-4 rounded-lg border-l-2 border-indigo-500">
                        <h4 className="text-xs uppercase text-indigo-400 font-bold mb-1">Live Observation</h4>
                        <p className="text-slate-300 text-sm leading-relaxed">{quickAnalysis}</p>
                     </div>
                     
                     {answer && (
                        <div className="bg-purple-900/10 p-4 rounded-lg border border-purple-500/30">
                            <h4 className="text-xs uppercase text-purple-400 font-bold mb-2">Deep Analysis (Gemini 3 Pro)</h4>
                            <div className="text-slate-200 text-sm whitespace-pre-line leading-relaxed">
                                {answer}
                            </div>
                        </div>
                    )}
                 </div>

                 <form onSubmit={handleDeepDive} className="relative flex-none">
                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask complex neurobiology questions..."
                        className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg pl-4 pr-12 py-3 text-sm focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none"
                    />
                    <button 
                        type="submit"
                        disabled={isThinking || !question.trim()}
                        className="absolute right-2 top-2 p-1.5 bg-purple-600 text-white rounded-md hover:bg-purple-500 disabled:opacity-50"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    </button>
                </form>
            </div>
        )}
    </div>
  );
};

export default AnalysisPanel;
