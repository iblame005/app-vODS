import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, X, Sparkles, Edit2, Check } from 'lucide-react';

interface RestTimerProps {
  onClose: () => void;
  themeColor: string;
  initialSeconds?: number;
  isSmart?: boolean;
}

const RestTimer: React.FC<RestTimerProps> = ({ onClose, themeColor, initialSeconds = 90, isSmart }) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(true);
  const [initialTime, setInitialTime] = useState(initialSeconds);
  const [isEditing, setIsEditing] = useState(false);
  const [editMinutes, setEditMinutes] = useState(Math.floor(initialSeconds / 60));
  const [editSeconds, setEditSeconds] = useState(initialSeconds % 60);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (audioRef.current) {
        audioRef.current.play().catch(e => console.log('Audio blocked'));
      }
      setIsActive(false);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setTimeLeft(initialTime);
    setIsActive(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const saveEdit = () => {
    const total = editMinutes * 60 + editSeconds;
    if (total > 0) {
      setInitialTime(total);
      setTimeLeft(total);
      setIsEditing(false);
      setIsActive(true);
    }
  };

  const handlePreset = (seconds: number) => {
    setInitialTime(seconds);
    setTimeLeft(seconds);
    setIsActive(true);
  };

  return (
    <div className="fixed bottom-24 right-4 left-4 md:left-auto md:bottom-6 md:right-6 bg-zinc-900 border-2 border-zinc-800 p-6 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.8)] md:w-80 animate-in fade-in zoom-in duration-300 z-[200]">
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3" />
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-zinc-500">Descanso</h3>
          {isSmart && (
            <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter border border-emerald-500/20">
              <Sparkles size={8} /> Inteligente
            </span>
          )}
        </div>
        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-500 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="text-center mb-8 relative group">
        {isEditing ? (
          <div className="flex items-center justify-center gap-2">
            {/* Fix: Replaced invalid ringColor with borderColor */}
            <input 
              type="number" 
              className="bg-zinc-800 w-16 text-3xl font-black text-center rounded-xl py-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900" 
              style={{ borderColor: themeColor }}
              value={editMinutes}
              onChange={e => setEditMinutes(Math.max(0, Number(e.target.value)))}
              autoFocus
            />
            <span className="text-3xl font-black">:</span>
            {/* Fix: Replaced invalid ringColor with borderColor */}
            <input 
              type="number" 
              className="bg-zinc-800 w-16 text-3xl font-black text-center rounded-xl py-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900" 
              style={{ borderColor: themeColor }}
              value={editSeconds}
              onChange={e => setEditSeconds(Math.min(59, Math.max(0, Number(e.target.value))))}
            />
            <button onClick={saveEdit} className="p-2 bg-emerald-500 text-black rounded-full ml-2">
              <Check size={20} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-4">
            <div className="text-5xl font-black font-mono tracking-tighter tabular-nums" style={{ color: themeColor }}>
              {formatTime(timeLeft)}
            </div>
            <button 
              onClick={() => {
                setIsEditing(true);
                setIsActive(false);
                setEditMinutes(Math.floor(timeLeft / 60));
                setEditSeconds(timeLeft % 60);
              }}
              className="p-2 text-zinc-600 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
            >
              <Edit2 size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-center gap-4">
          <button onClick={resetTimer} className="p-4 bg-zinc-800 rounded-2xl hover:bg-zinc-700 transition-all active:scale-95 text-zinc-400">
            <RotateCcw className="w-5 h-5" />
          </button>
          <button 
            onClick={toggleTimer}
            style={{ backgroundColor: themeColor }}
            className="p-5 rounded-3xl transition-all active:scale-95 shadow-xl shadow-current/20"
          >
            {isActive ? (
              <Pause className="w-7 h-7 text-black fill-current" />
            ) : (
              <Play className="w-7 h-7 text-black fill-current" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => handlePreset(90)} className={`text-[10px] font-black uppercase py-2.5 rounded-xl border transition-all ${timeLeft === 90 ? 'bg-white text-black border-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>1:30</button>
          <button onClick={() => handlePreset(120)} className={`text-[10px] font-black uppercase py-2.5 rounded-xl border transition-all ${timeLeft === 120 ? 'bg-white text-black border-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>2:00</button>
          <button onClick={() => handlePreset(150)} className={`text-[10px] font-black uppercase py-2.5 rounded-xl border transition-all ${timeLeft === 150 ? 'bg-white text-black border-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>2:30</button>
        </div>
      </div>
    </div>
  );
};

export default RestTimer;