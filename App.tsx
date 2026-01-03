
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StopwatchDisplay } from './components/StopwatchDisplay';
import { LapList } from './components/LapList';
import { LapData } from './types';
import { getPerformanceInsights } from './services/geminiService';

const App: React.FC = () => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<LapData[]>([]);
  const [insights, setInsights] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const timerRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const startStopwatch = () => {
    if (!isRunning) {
      setIsRunning(true);
      lastUpdateRef.current = performance.now();
      const step = (timestamp: number) => {
        const delta = timestamp - lastUpdateRef.current;
        lastUpdateRef.current = timestamp;
        setTime(prev => prev + delta);
        timerRef.current = requestAnimationFrame(step);
      };
      timerRef.current = requestAnimationFrame(step);
    } else {
      setIsRunning(false);
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    }
  };

  const resetStopwatch = () => {
    setIsRunning(false);
    if (timerRef.current) cancelAnimationFrame(timerRef.current);
    setTime(0);
    setLaps([]);
    setInsights(null);
  };

  const recordLap = () => {
    const lastLapTime = laps.length > 0 ? laps[laps.length - 1].overallTime : 0;
    const currentLapTime = time - lastLapTime;
    
    const newLap: LapData = {
      id: laps.length + 1,
      time: currentLapTime,
      overallTime: time,
    };
    
    setLaps(prev => [...prev, newLap]);
  };

  const analyzePerformance = async () => {
    if (laps.length === 0) return;
    setIsAnalyzing(true);
    setInsights(null);
    try {
      const result = await getPerformanceInsights(laps.map(l => l.time));
      setInsights(result);
    } catch (err) {
      setInsights("Unable to analyze laps at this time.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600 blur-[120px] rounded-full"></div>
      </div>

      <div className="w-full max-w-2xl z-10 space-y-8">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-3">
            <span className="bg-emerald-500 p-1.5 rounded-lg">
               <i className="fa-solid fa-bolt text-slate-900"></i>
            </span>
            ZENITH <span className="text-emerald-400">PRO</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm font-medium uppercase tracking-[0.2em]">Precision Timekeeper</p>
        </header>

        {/* Stopwatch Main Area */}
        <div className="glass rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <StopwatchDisplay time={time} isRunning={isRunning} />
          
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
            <button 
              onClick={recordLap}
              disabled={!isRunning && time === 0}
              className="group flex flex-col items-center gap-2 disabled:opacity-30 transition-all active:scale-95"
            >
              <div className="w-14 h-14 rounded-full border-2 border-slate-600 flex items-center justify-center group-hover:bg-slate-800 transition-colors">
                <i className="fa-solid fa-flag text-slate-300"></i>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 group-hover:text-slate-300">Lap</span>
            </button>

            <button 
              onClick={startStopwatch}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl shadow-lg transition-all active:scale-90 ${
                isRunning 
                ? 'bg-slate-100 text-slate-900 hover:bg-white' 
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-500/20'
              }`}
            >
              <i className={`fa-solid ${isRunning ? 'fa-pause' : 'fa-play ml-1'}`}></i>
            </button>

            <button 
              onClick={resetStopwatch}
              disabled={time === 0}
              className="group flex flex-col items-center gap-2 disabled:opacity-30 transition-all active:scale-95"
            >
              <div className="w-14 h-14 rounded-full border-2 border-slate-600 flex items-center justify-center group-hover:bg-slate-800 transition-colors">
                <i className="fa-solid fa-rotate-left text-slate-300"></i>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 group-hover:text-slate-300">Reset</span>
            </button>
          </div>
        </div>

        {/* Tabs / Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Lap Section */}
          <div className="glass rounded-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <i className="fa-solid fa-list-ul text-emerald-500"></i> Lap History
              </h2>
              <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-[10px] font-bold">{laps.length} Laps</span>
            </div>
            <LapList laps={laps} />
          </div>

          {/* AI Insights Section */}
          <div className="glass rounded-2xl p-6 relative h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <i className="fa-solid fa-brain text-purple-400"></i> AI Insights
              </h2>
              {laps.length >= 2 && !isRunning && (
                <button 
                  onClick={analyzePerformance}
                  disabled={isAnalyzing}
                  className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors uppercase"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Refresh'}
                </button>
              )}
            </div>

            {laps.length < 2 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center text-slate-500">
                <i className="fa-solid fa-chart-line text-3xl mb-4 opacity-10"></i>
                <p className="text-xs">Record at least 2 laps to get <br/> AI performance coaching.</p>
              </div>
            ) : isRunning ? (
                <div className="flex flex-col items-center justify-center h-48 text-center text-slate-500">
                  <div className="animate-pulse-soft">
                    <i className="fa-solid fa-microchip text-3xl mb-4 text-emerald-500/50"></i>
                  </div>
                  <p className="text-xs">Finish your set to unlock <br/> professional coaching insights.</p>
                </div>
            ) : isAnalyzing ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.1s]"></div>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.2s]"></div>
                </div>
                <p className="text-xs text-slate-400 animate-pulse">Gemini is analyzing your splits...</p>
              </div>
            ) : insights ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
                  <p className="text-sm text-slate-200 leading-relaxed italic">
                    "{insights}"
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <i className="fa-solid fa-check-circle text-emerald-500"></i>
                  <span>Analysis based on {laps.length} recorded segments</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                 <button 
                  onClick={analyzePerformance}
                  className="px-6 py-2.5 bg-slate-100 text-slate-900 rounded-full text-xs font-bold hover:bg-white transition-all transform hover:scale-105"
                >
                  Get AI Coaching
                </button>
                <p className="text-[10px] text-slate-500 mt-4 px-8 leading-tight">Gemini will analyze your consistency and provide tactical feedback.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="mt-12 text-slate-600 text-[10px] uppercase tracking-[0.3em] font-medium z-10">
        Engineered for Excellence • © 2024 Zenith Labs
      </footer>
    </div>
  );
};

export default App;
