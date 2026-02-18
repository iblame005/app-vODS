
import React, { useState } from 'react';
import { Plus, X, Droplets, Utensils, Dumbbell, Moon, Scale, Zap, Bike } from 'lucide-react';

interface FABProps {
  themeColor: string;
  onAction: (type: 'water' | 'food' | 'workout' | 'sleep' | 'weight' | 'cardio') => void;
}

const FAB: React.FC<FABProps> = ({ themeColor, onAction }) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { id: 'water', label: '+ Água', icon: <Droplets />, color: '#3B82F6' },
    { id: 'food', label: '+ Dieta', icon: <Utensils />, color: '#10B981' },
    { id: 'workout', label: '+ Treino', icon: <Dumbbell />, color: '#F59E0B' },
    { id: 'cardio', label: '+ Cardio', icon: <Bike />, color: '#F43F5E' },
    { id: 'sleep', label: '+ Sono', icon: <Moon />, color: '#8B5CF6' },
    { id: 'weight', label: '+ Peso', icon: <Scale />, color: '#EC4899' },
  ];

  return (
    <>
      <div className="fixed bottom-24 right-6 z-[60] flex flex-col items-end gap-4 md:bottom-10 md:right-10">
        {isOpen && (
          <div className="bg-[#141414] border border-zinc-800 p-4 rounded-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300 w-48 mb-4 backdrop-blur-xl">
            <div className="space-y-2">
              {actions.map(action => (
                <button 
                  key={action.id}
                  onClick={() => { onAction(action.id as any); setIsOpen(false); }}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-zinc-900 transition-colors group"
                >
                  <div className="p-2 rounded-xl bg-zinc-900 group-hover:bg-zinc-800 transition-colors" style={{ color: action.color }}>
                    {React.cloneElement(action.icon as any, { size: 16 })}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-white">{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`p-5 rounded-[2rem] shadow-2xl transition-all active:scale-90 bg-brand-gradient ${isOpen ? 'rotate-45' : ''}`}
        >
          {isOpen ? <X className="text-black" /> : <Plus className="text-black" />}
        </button>
      </div>
      
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50]" onClick={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default FAB;
