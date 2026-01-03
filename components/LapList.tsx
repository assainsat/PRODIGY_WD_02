
import React from 'react';
import { LapData } from '../types';

interface LapListProps {
  laps: LapData[];
}

export const LapList: React.FC<LapListProps> = ({ laps }) => {
  const formatLapTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  if (laps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <i className="fa-solid fa-stopwatch text-4xl mb-4 opacity-20"></i>
        <p className="text-sm font-medium">No laps recorded yet</p>
      </div>
    );
  }

  const sortedLaps = [...laps].reverse();
  const fastestLapId = laps.length > 1 ? laps.reduce((prev, curr) => (prev.time < curr.time ? prev : curr)).id : -1;
  const slowestLapId = laps.length > 1 ? laps.reduce((prev, curr) => (prev.time > curr.time ? prev : curr)).id : -1;

  return (
    <div className="w-full max-h-[400px] overflow-y-auto px-4 custom-scrollbar">
      <div className="space-y-2">
        {sortedLaps.map((lap) => (
          <div 
            key={lap.id} 
            className="flex items-center justify-between p-4 glass rounded-xl hover:bg-slate-800/80 transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-slate-500 mono text-sm font-bold w-10">#{lap.id}</span>
              <div className="flex flex-col">
                <span className="text-slate-400 text-xs uppercase font-semibold">Lap Split</span>
                <span className={`mono text-lg font-bold ${lap.id === fastestLapId ? 'text-emerald-400' : lap.id === slowestLapId ? 'text-rose-400' : 'text-slate-100'}`}>
                  {formatLapTime(lap.time)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-slate-500 text-xs uppercase font-semibold block">Overall</span>
              <span className="mono text-sm text-slate-300">
                {formatLapTime(lap.overallTime)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
