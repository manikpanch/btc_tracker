
import React from 'react';
import { ThresholdAlert } from '../types';

interface AlertCardProps {
  alert: ThresholdAlert;
  currentPrice: number;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, currentPrice }) => {
  const { percentage, direction, targetPrice, isTriggered } = alert;
  
  const progress = direction === 'up' 
    ? (currentPrice / targetPrice) * 100 
    : (targetPrice / currentPrice) * 100;
  
  const constrainedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`p-4 rounded-lg border transition-all duration-500 ${
      isTriggered 
        ? 'bg-emerald-900/20 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
        : 'bg-slate-900/40 border-slate-800'
    }`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold text-slate-400">
          {direction.toUpperCase()} {percentage}%
        </span>
        <span className={`text-xs px-2 py-1 rounded ${isTriggered ? 'bg-emerald-500 text-white animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
          {isTriggered ? 'TRIGGERED' : 'PENDING'}
        </span>
      </div>
      <div className="text-xl font-mono text-white mb-3">
        ${targetPrice.toLocaleString()}
      </div>
      {!isTriggered && (
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ${direction === 'up' ? 'bg-blue-500' : 'bg-red-500'}`}
            style={{ width: `${constrainedProgress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default AlertCard;
