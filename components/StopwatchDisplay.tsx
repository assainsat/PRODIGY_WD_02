
import React from 'react';

interface StopwatchDisplayProps {
  time: number;
  isRunning: boolean;
}

export const StopwatchDisplay: React.FC<StopwatchDisplayProps> = ({ time, isRunning }) => {
  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);

    return {
      min: minutes.toString().padStart(2, '0'),
      sec: seconds.toString().padStart(2, '0'),
      ms: centiseconds.toString().padStart(2, '0'),
    };
  };

  const { min, sec, ms } = formatTime(time);

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`mono text-7xl md:text-9xl font-bold tracking-tighter flex items-baseline gap-2 transition-all duration-300 ${isRunning ? 'text-emerald-400' : 'text-slate-200'}`}>
        <span className="w-20 md:w-32 text-center">{min}</span>
        <span className="text-4xl md:text-6xl text-slate-500">:</span>
        <span className="w-20 md:w-32 text-center">{sec}</span>
        <span className="text-4xl md:text-6xl text-slate-500">.</span>
        <span className="text-4xl md:text-6xl w-14 md:w-24 text-center text-slate-400">{ms}</span>
      </div>
      <div className="mt-4 text-slate-500 font-medium tracking-widest uppercase text-sm">
        {isRunning ? 'Timer Active' : 'Standby'}
      </div>
    </div>
  );
};
