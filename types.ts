
export interface LapData {
  id: number;
  time: number;
  overallTime: number;
}

export interface PerformanceInsights {
  fastestLap: string;
  slowestLap: string;
  averageLap: string;
  coachingMessage: string;
}
