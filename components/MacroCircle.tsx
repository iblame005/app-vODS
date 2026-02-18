
import React from 'react';

interface MacroCircleProps {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: string;
  opacity?: number;
}

const MacroCircle: React.FC<MacroCircleProps> = ({ label, current, goal, unit, color, opacity = 1 }) => {
  const percentage = Math.min((current / (goal || 1)) * 100, 100);
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const getHexWithOpacity = (hex: string, alpha: number) => {
    if (hex === '#FFFFFF') return `rgba(255, 255, 255, ${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const strokeColor = getHexWithOpacity(color, opacity);

  return (
    <div className="flex flex-col items-center justify-center w-full min-w-[70px]">
      <div className="relative w-16 h-16 mb-2 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke="rgba(39, 39, 42, 0.4)"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke={strokeColor}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] font-black leading-none">{current}</span>
          <span className="text-[7px] text-zinc-600 font-bold uppercase tracking-tighter">{unit}</span>
        </div>
      </div>
      <p className="text-[8px] text-zinc-500 font-black uppercase tracking-widest">{label}</p>
    </div>
  );
};

export default MacroCircle;
