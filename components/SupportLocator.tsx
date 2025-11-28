import React, { useState } from 'react';
import { findSupportResources } from '../services/geminiService';
import { SupportLocation } from '../types';

const SupportLocator: React.FC = () => {
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{ text: string; locations: SupportLocation[] } | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;

    setIsLoading(true);
    const data = await findSupportResources(location);
    setResults(data);
    setIsLoading(false);
  };

  const handleUseMyLoc = () => {
    if ('geolocation' in navigator) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(async (position) => {
         const { latitude, longitude } = position.coords;
         const data = await findSupportResources(`${latitude}, ${longitude}`);
         setResults(data);
         setIsLoading(false);
         setLocation('My Location');
      }, (err) => {
          console.error(err);
          setIsLoading(false);
          alert('Could not get location. Please enter city manually.');
      });
    }
  };

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 mt-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <div>
           <h3 className="text-xl font-bold text-white">Find Real-World Support</h3>
           <p className="text-slate-400 text-sm">Powered by Google Maps Grounding</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter city or zip code..."
          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button
            type="button"
            onClick={handleUseMyLoc}
            className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700"
            title="Use My Location"
        >
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {results && (
        <div className="animate-fade-in">
            <p className="text-slate-300 mb-4 text-sm">{results.text}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.locations.map((loc, idx) => (
                    <a 
                        key={idx} 
                        href={loc.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center p-3 bg-slate-950 rounded border border-slate-700 hover:border-blue-500 transition-colors"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400 mr-2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                        <span className="text-blue-400 font-medium truncate">{loc.title}</span>
                    </a>
                ))}
            </div>
            {results.locations.length === 0 && !isLoading && (
                <div className="text-slate-500 text-sm italic">No specific map locations returned. Try a different city.</div>
            )}
        </div>
      )}
    </div>
  );
};

export default SupportLocator;